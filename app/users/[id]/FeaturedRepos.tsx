// Server Component: the public repositories chosen by the user (table featured_repos).
// Each card says how the user is linked to the repository, and only claims what GitHub confirms.
import { getGithubRepo, getRepoRelation, type RepoRelation } from "@/lib/github"
import GithubRepoCard, { GithubCardsSkeleton, GithubNotice, githubMessages } from "@/components/GithubRepoCard"
import GithubIdentity from "./GithubIdentity"

type Props = {
    repos: { id: number; repo: string }[]
    username: string | null   // GitHub username of the profile, if any
    verified: boolean
}

export default function FeaturedRepos({ repos, username, verified }: Props) {
    return (
        <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold">Featured repositories</h2>
                {username && <GithubIdentity username={username} verified={verified}/>}
            </div>

            {repos.length === 0 ? (
                <GithubNotice>No featured repository yet.</GithubNotice>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                    {/* sibling async components: the GitHub calls run in parallel */}
                    {repos.map((featured) => (
                        <li key={featured.id}>
                            <FeaturedRepoCard repo={featured.repo} username={username} verified={verified}/>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

async function FeaturedRepoCard({ repo, username, verified }: { repo: string; username: string | null; verified: boolean }) {
    const [repoResult, relation] = await Promise.all([getGithubRepo(repo), getRepoRelation(repo, username)])

    if (repoResult.status !== "ok") {
        return (
            <GithubNotice>
                <span className="font-semibold text-ink">{repo}</span>
                <br/>
                {repoResult.status === "not_found" ? "This repository no longer exists or is now private." : githubMessages[repoResult.status]}
            </GithubNotice>
        )
    }

    return (
        <GithubRepoCard repo={repoResult.repo} showOwner>
            <RelationBadge relation={relation} username={username} verified={verified}/>
        </GithubRepoCard>
    )
}

// a ✓ only when GitHub confirms the link AND the username is the one GitHub gave at sign-in
function RelationBadge({ relation, username, verified }: { relation: RepoRelation; username: string | null; verified: boolean }) {
    const notVerified = " · username not verified"

    switch (relation.kind) {
        case "owner":
            return verified
                ? <span className="font-semibold text-accent">✓ Owner</span>
                : <span className="text-muted">Owned by @{username}{notVerified}</span>
        case "contributor": {
            const commits = `${relation.commits} commit${relation.commits === 1 ? "" : "s"}`
            return verified
                ? <span className="font-semibold text-accent">✓ Contributor · {commits}</span>
                : <span className="text-muted">{commits} by @{username}{notVerified}</span>
        }
        case "unknown":
            return <span className="text-muted">The link with this repository could not be checked right now.</span>
        case "declared":
            // no fake badge, but no accusation either: GitHub only counts some commits
            return <span className="text-muted">Added by the user.</span>
    }
}

export function FeaturedReposSkeleton() {
    return (
        <section className="mt-8">
            <div className="mb-4 h-6 w-52 animate-pulse rounded bg-line motion-reduce:animate-none" />
            <GithubCardsSkeleton label="Loading the featured repositories"/>
        </section>
    )
}
