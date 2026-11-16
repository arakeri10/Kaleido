// Server Component: the user's own public repositories, each with a "Feature" button.
// Plain forms posting to a Server Action: picking a repository works without JavaScript.
import { getGithubRepos } from "@/lib/github"
import { GithubCardsSkeleton, GithubNotice, githubMessages } from "@/components/GithubRepoCard"
import { featureOwnRepo } from "./actions"

type Props = {
    username: string
    featured: string[]   // repositories already featured, to hide them from the list
    full: boolean        // limit reached: the buttons are disabled
}

export default async function OwnReposPicker({ username, featured, full }: Props) {
    const result = await getGithubRepos(username)

    if (result.status !== "ok") {
        return (
            <GithubNotice>
                {result.status === "not_found" ? `No GitHub account was found for @${username}.` : githubMessages[result.status]}
            </GithubNotice>
        )
    }

    const alreadyFeatured = new Set(featured.map((repo) => repo.toLowerCase()))
    const repos = result.repos.filter((repo) => !alreadyFeatured.has(repo.fullName.toLowerCase()))

    if (repos.length === 0) {
        return (
            <GithubNotice>
                {result.repos.length === 0 ? `@${username} has no public repository yet.` : "All your public repositories are featured."}
            </GithubNotice>
        )
    }

    return (
        <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-lg border border-line px-4">
            {repos.map((repo) => (
                <li key={repo.id} className="flex items-center justify-between gap-4 py-2">
                    <span className="min-w-0">
                        <span className="block truncate text-sm">{repo.name}</span>
                        {repo.description && <span className="block truncate text-xs text-muted">{repo.description}</span>}
                    </span>
                    <form action={featureOwnRepo.bind(null, repo.fullName)}>
                        <button type="submit" disabled={full} aria-label={`Feature ${repo.name}`}
                                className="shrink-0 rounded-full border border-line px-3 py-1 text-xs transition-colors duration-200 hover:border-accent hover:text-accent disabled:opacity-50 motion-reduce:transition-none">
                            Feature
                        </button>
                    </form>
                </li>
            ))}
        </ul>
    )
}

export function OwnReposPickerSkeleton() {
    return <GithubCardsSkeleton label="Loading your GitHub repositories"/>
}
