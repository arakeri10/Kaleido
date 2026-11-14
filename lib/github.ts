// Public GitHub REST API, without any token: https://docs.github.com/en/rest
// Limit: 60 requests per hour and per server IP, hence the cache on every read.
// Only called on the server (Server Components and Server Actions).

export type GithubRepo = {
    id: number
    name: string
    fullName: string        // "owner/repository", with GitHub's own case
    url: string
    description: string | null
    language: string | null
    stars: number
    updatedAt: string
}

// failures shared by every call: the components show a different message for each one
export type GithubFailure =
    | { status: "not_found" }       // unknown account or repository (a private repository is also a 404)
    | { status: "rate_limited" }    // more than 60 requests in the hour
    | { status: "error" }           // network error or unexpected answer

export type GithubReposResult = { status: "ok"; repos: GithubRepo[] } | GithubFailure
export type GithubRepoResult = { status: "ok"; repo: GithubRepo } | GithubFailure
export type GithubUserResult = { status: "ok"; login: string } | GithubFailure
export type ContributionResult =
    | { status: "found"; commits: number }
    | { status: "not_found" }       // the username is not among the contributors GitHub lists
    | { status: "unavailable" }     // GitHub could not answer: we cannot tell

// link between a profile's GitHub username and a featured repository, shown as a badge
export type RepoRelation =
    | { kind: "owner" }                         // the repository belongs to the username
    | { kind: "contributor"; commits: number }  // GitHub lists the username among the contributors
    | { kind: "declared" }                      // nothing found: only the user says so
    | { kind: "unknown" }                       // GitHub could not answer

// fields of the API answers that we use (the real objects have dozens more)
type ApiRepo = {
    id: number
    name: string
    full_name: string
    html_url: string
    description: string | null
    language: string | null
    stargazers_count: number
    pushed_at: string
    fork: boolean
    private: boolean
}
type ApiContributor = { login?: string; contributions: number }

// same rules as GitHub, and as the checks in the database
const LOGIN_FORMAT = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/
const REPO_FORMAT = /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9._-]{1,100}$/
const ONE_HOUR = 3600

// each featured repository costs up to 2 GitHub requests per hour on the profile: keep the list short
export const MAX_FEATURED_REPOS = 6

// ---------- user input ----------

// "octocat", "@octocat" or "https://github.com/octocat" → "octocat"; null if invalid
export function parseGithubUsername(input: string): string | null {
    const value = input.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/\/+$/, "")
    return LOGIN_FORMAT.test(value) ? value : null
}

// "owner/repo", "github.com/owner/repo" or "https://github.com/owner/repo(.git)(/tree/main…)" → "owner/repo"
export function parseGithubRepo(input: string): string | null {
    let value = input.trim()
    if (/^(https?:\/\/)?(www\.)?github\.com\//i.test(value)) {
        value = value.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").split(/[?#]/)[0]
    } else if (value.includes("://") || value.includes(".com/")) {
        return null   // another site (GitLab…)
    }
    const [owner, repo] = value.split("/")
    const name = (repo ?? "").replace(/\.git$/i, "")
    if (name === "." || name === "..") return null
    const fullName = `${owner}/${name}`
    return REPO_FORMAT.test(fullName) ? fullName : null
}

// GitHub logins are case-insensitive
export function sameLogin(a: string | null, b: string | null) {
    return a !== null && b !== null && a.toLowerCase() === b.toLowerCase()
}

// ---------- API calls ----------

// fresh: skip the cache, for the checks made when a form is submitted
async function githubGet<T>(path: string, fresh = false): Promise<{ status: "ok"; data: T | null } | GithubFailure> {
    try {
        const response = await fetch(`https://api.github.com${path}`, {
            headers: {
                Accept: "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "User-Agent": "kaleido-portfolio",   // required by the GitHub API
            },
            // cached for one hour by Next.js: every visit does not hit GitHub
            ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: ONE_HOUR } }),
        })

        if (response.status === 404) return { status: "not_found" }
        if (response.status === 403 || response.status === 429) return { status: "rate_limited" }
        if (!response.ok) return { status: "error" }
        if (response.status === 204) return { status: "ok", data: null }   // e.g. an empty repository has no contributors
        return { status: "ok", data: (await response.json()) as T }
    } catch {
        // GitHub unreachable: the pages must still work
        return { status: "error" }
    }
}

function toRepo(repo: ApiRepo): GithubRepo {
    return {
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        url: repo.html_url,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        updatedAt: repo.pushed_at,
    }
}

// public repositories owned by a user, most recently pushed first, without forks
// (offered in the profile settings, so that the user picks the ones to feature)
export async function getGithubRepos(username: string, limit = 30): Promise<GithubReposResult> {
    // the database already checks the format; checking again protects the URL
    if (!LOGIN_FORMAT.test(username)) return { status: "not_found" }

    const result = await githubGet<ApiRepo[]>(`/users/${username}/repos?type=owner&sort=pushed&per_page=30`)
    if (result.status !== "ok") return result

    const repos = (result.data ?? [])
        .filter((repo) => !repo.fork)   // forks are someone else's work
        .slice(0, limit)
        .map(toRepo)
    return { status: "ok", repos }
}

// one public repository; "owner/repo" must come from parseGithubRepo or from the database
export async function getGithubRepo(fullName: string, fresh = false): Promise<GithubRepoResult> {
    if (!REPO_FORMAT.test(fullName)) return { status: "not_found" }

    const result = await githubGet<ApiRepo>(`/repos/${fullName}`, fresh)
    if (result.status !== "ok") return result
    // without a token GitHub never returns a private repository; checked anyway
    if (!result.data || result.data.private) return { status: "not_found" }
    return { status: "ok", repo: toRepo(result.data) }
}

// does this GitHub account exist? Returns the login with GitHub's own case
export async function getGithubUser(username: string, fresh = false): Promise<GithubUserResult> {
    if (!LOGIN_FORMAT.test(username)) return { status: "not_found" }

    const result = await githubGet<{ login: string }>(`/users/${username}`, fresh)
    if (result.status !== "ok") return result
    return result.data ? { status: "ok", login: result.data.login } : { status: "error" }
}

// commits of a user in a repository, from GitHub's list of contributors.
// The list only counts commits on the default branch linked to a GitHub account,
// and one page holds the 100 biggest contributors: enough for personal and group projects.
export async function getContributorCommits(fullName: string, username: string): Promise<ContributionResult> {
    if (!REPO_FORMAT.test(fullName) || !LOGIN_FORMAT.test(username)) return { status: "unavailable" }

    const result = await githubGet<ApiContributor[]>(`/repos/${fullName}/contributors?per_page=100`)
    if (result.status !== "ok") return { status: "unavailable" }

    const contributor = (result.data ?? []).find((c) => sameLogin(c.login ?? null, username))
    return contributor ? { status: "found", commits: contributor.contributions } : { status: "not_found" }
}

// owner: compared with the "owner/" part of the name, without any request;
// otherwise GitHub's list of contributors is checked
export async function getRepoRelation(fullName: string, username: string | null): Promise<RepoRelation> {
    if (!username) return { kind: "declared" }
    if (sameLogin(fullName.split("/")[0], username)) return { kind: "owner" }

    const contribution = await getContributorCommits(fullName, username)
    if (contribution.status === "found") return { kind: "contributor", commits: contribution.commits }
    return contribution.status === "not_found" ? { kind: "declared" } : { kind: "unknown" }
}
