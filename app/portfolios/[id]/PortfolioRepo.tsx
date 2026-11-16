// Server Component: the public GitHub repository linked to the portfolio (portfolios.github_repo).
// It may belong to the author, to a teammate or to an organization: the card shows "owner/repo".
import { getGithubRepo } from "@/lib/github"
import GithubRepoCard, { GithubCardsSkeleton, GithubNotice, githubMessages } from "@/components/GithubRepoCard"

export default async function PortfolioRepo({ repo }: { repo: string }) {
    const result = await getGithubRepo(repo)

    return (
        <section className="mt-6 max-w-md">
            <h2 className="mb-3 text-lg font-semibold">GitHub repository</h2>
            {result.status === "ok" ? (
                <GithubRepoCard repo={result.repo} showOwner/>
            ) : (
                <GithubNotice>
                    <span className="font-semibold text-ink">{repo}</span>
                    <br/>
                    {result.status === "not_found" ? "This repository no longer exists or is now private." : githubMessages[result.status]}
                </GithubNotice>
            )}
        </section>
    )
}

export function PortfolioRepoSkeleton() {
    return (
        <section className="mt-6 max-w-md">
            <div className="mb-3 h-6 w-44 animate-pulse rounded bg-line motion-reduce:animate-none" />
            <GithubCardsSkeleton label="Loading the GitHub repository" count={1}/>
        </section>
    )
}
