// app/dashboard/profile/page.tsx
// Profile settings: GitHub username and featured repositories. Rendered for each request (session cookies),
// like the rest of the dashboard; only the one-field forms are client components.
import { Suspense } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MAX_FEATURED_REPOS, sameLogin } from "@/lib/github"
import { loadError } from "@/lib/errors"
import ProfileField from "./ProfileField"
import OwnReposPicker, { OwnReposPickerSkeleton } from "./OwnReposPicker"
import { addFeaturedRepo, removeFeaturedRepo, updateGithubUsername } from "./actions"

const cardClass = "flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6"

export const metadata = { title: "Profile settings" }

export default async function ProfileSettingsPage() {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")
    const userId = data.claims.sub

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("github_username, github_login, featured_repos(id, repo)")
        .eq("id", userId)
        .order("created_at", { referencedTable: "featured_repos" })
        .maybeSingle()
    // without the profile the settings would look empty: show the error page instead
    if (error) throw loadError("your profile", error)

    const username = profile?.github_username ?? null
    const login = profile?.github_login ?? null
    const featured = profile?.featured_repos ?? []
    const full = featured.length >= MAX_FEATURED_REPOS

    return (
        <section className="mx-auto flex max-w-2xl flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <h1 className="text-3xl font-semibold tracking-tight">Profile settings</h1>
                <Link href={`/users/${userId}`}
                      className="text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                    View my public profile →
                </Link>
            </div>

            <div className={cardClass}>
                <h2 className="text-lg font-semibold">GitHub account</h2>
                <ProfileField action={updateGithubUsername} name="github_username" label="GitHub username (optional)"
                              submitLabel="Save" defaultValue={username ?? ""} placeholder="octocat"
                              hint="Used to list your repositories below and to check your contributions."/>
                <p className="text-sm text-muted">
                    {login && sameLogin(username, login) ? (
                        <span className="text-accent">✓ Verified: this is the GitHub account you signed in with.</span>
                    ) : login ? (
                        <>You signed in with GitHub as <strong>@{login}</strong>. Any other username is shown as not verified.</>
                    ) : (
                        <>You did not sign in with GitHub, so your username is shown as <strong>not verified</strong> on your profile.</>
                    )}
                </p>
            </div>

            <div className={cardClass}>
                <div>
                    <h2 className="text-lg font-semibold">Featured repositories</h2>
                    <p className="mt-1 text-sm text-muted">
                        The public repositories shown on your profile, {MAX_FEATURED_REPOS} at most: your own projects,
                        or projects you contributed to. Your profile says &quot;Owner&quot; or shows your commit count
                        only when GitHub confirms it.
                    </p>
                </div>

                {featured.length === 0 ? (
                    <p className="text-sm text-muted">No featured repository yet.</p>
                ) : (
                    <ul className="divide-y divide-line">
                        {featured.map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-4 py-2">
                                <a href={`https://github.com/${item.repo}`} target="_blank" rel="noopener noreferrer"
                                   className="min-w-0 truncate text-sm transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                                    {item.repo}
                                </a>
                                {/* a plain form: removing works without JavaScript */}
                                <form action={removeFeaturedRepo.bind(null, item.id)}>
                                    <button type="submit" aria-label={`Remove ${item.repo}`}
                                            className="shrink-0 text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                                        Remove
                                    </button>
                                </form>
                            </li>
                        ))}
                    </ul>
                )}
                {full && <p className="text-sm text-muted">You have reached the limit: remove a repository to add another one.</p>}

                <div className="flex flex-col gap-2 border-t border-line pt-4">
                    <h3 className="text-sm font-semibold">Your repositories</h3>
                    {username ? (
                        <Suspense fallback={<OwnReposPickerSkeleton/>}>
                            <OwnReposPicker username={username} featured={featured.map((item) => item.repo)} full={full}/>
                        </Suspense>
                    ) : (
                        <p className="text-sm text-muted">Add your GitHub username above to pick from your repositories.</p>
                    )}
                </div>

                <div className="border-t border-line pt-4">
                    <ProfileField action={addFeaturedRepo} name="repo" label="Another repository" submitLabel="Add"
                                  placeholder="owner/repository or https://github.com/owner/repository" disabled={full}
                                  hint="Any public repository: a teammate's, an organization's, a project you contributed to."/>
                </div>
            </div>
        </section>
    )
}
