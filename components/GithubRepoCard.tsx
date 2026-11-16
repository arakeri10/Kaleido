// Card of a public GitHub repository, shared by the profile (featured repositories)
// and the portfolio page. No hooks: it renders on the server.
import type { ReactNode } from "react"
import type { GithubRepo } from "@/lib/github"

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })

type Props = {
    repo: GithubRepo
    showOwner?: boolean     // "owner/repo" when the repository may belong to someone else
    children?: ReactNode    // extra line under the card, e.g. the contribution badge
}

export default function GithubRepoCard({ repo, showOwner = false, children }: Props) {
    return (
        <div className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-accent motion-reduce:transition-none">
            <a href={repo.url} target="_blank" rel="noopener noreferrer"
               className="truncate font-semibold transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                {showOwner ? repo.fullName : repo.name}
                <span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
            <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted">
                {repo.description ?? "No description."}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {repo.language && <span>{repo.language}</span>}
                <span aria-label={`${repo.stars} stars`}>★ {repo.stars}</span>
                <span>Updated {dateFormat.format(new Date(repo.updatedAt))}</span>
            </p>
            {children && <div className="mt-3 border-t border-line pt-3 text-xs">{children}</div>}
        </div>
    )
}

// message in place of a card: unknown repository, GitHub unavailable…
export function GithubNotice({ children }: { children: ReactNode }) {
    return (
        <p role="status" className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
            {children}
        </p>
    )
}

// shown by <Suspense> while GitHub answers
export function GithubCardsSkeleton({ label, count = 2 }: { label: string; count?: number }) {
    return (
        <div aria-busy="true" aria-label={label} className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: count }, (_, n) => (
                <div key={n} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
                    <div className="h-4 w-1/2 animate-pulse rounded bg-line motion-reduce:animate-none" />
                    <div className="h-3 w-full animate-pulse rounded bg-line motion-reduce:animate-none" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-line motion-reduce:animate-none" />
                </div>
            ))}
        </div>
    )
}

export const githubMessages = {
    rate_limited: "GitHub is limiting requests right now. Please try again in a few minutes.",
    error: "GitHub could not be reached. Please try again later.",
}
