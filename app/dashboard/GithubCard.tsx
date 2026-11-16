import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { MAX_FEATURED_REPOS, sameLogin } from "@/lib/github"

// summary of the GitHub settings; the repositories themselves are on the public profile.
// Database only: no GitHub request from the dashboard.
export default async function GithubCard({ userId }: { userId: string }) {
    const supabase = await createClient()
    const { data: profile, error } = await supabase
        .from("profiles")
        .select("github_username, github_login, featured_repos(count)")
        .eq("id", userId)
        .maybeSingle()

    const username = profile?.github_username ?? null
    const featuredCount = profile?.featured_repos[0]?.count ?? 0

    return (
        <section className="rounded-2xl border border-line bg-surface p-6">
            <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold">GitHub</h2>
                <Link href="/dashboard/profile"
                      className="text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                    Manage
                </Link>
            </div>

            {error || !profile ? (
                <p className="text-sm text-muted">Your GitHub settings could not be loaded. Please try again later.</p>
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-page p-4">
                        <p className="text-sm text-muted">Account</p>
                        <p className="mt-1 truncate font-semibold">{username ? `@${username}` : "Not set"}</p>
                        {username && (
                            <p className="mt-1 text-xs text-muted">
                                {sameLogin(username, profile.github_login) ? "✓ Verified" : "Not verified"}
                            </p>
                        )}
                    </div>
                    <div className="rounded-lg bg-page p-4">
                        <p className="text-sm text-muted">Featured repositories</p>
                        <p className="mt-1 text-2xl font-semibold">{featuredCount} / {MAX_FEATURED_REPOS}</p>
                    </div>
                </div>
            )}
        </section>
    )
}
