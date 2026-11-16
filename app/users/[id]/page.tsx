import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { sameLogin } from "@/lib/github"
import { isMalformedId, loadError } from "@/lib/errors"
import PortfolioCard from "@/components/PortfolioCard"
import FeaturedRepos, { FeaturedReposSkeleton } from "./FeaturedRepos"

// ISR : permet de régénérer la fiche après 60 secondes.
export const revalidate = 60

export async function generateStaticParams() {
  const { data: users } = await supabase.from("profiles").select("id")
  return (users ?? []).map((user) => ({
    id: user.id,
  }))
}

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data: user, error } = await supabase
    .from("profiles")
    // ses portfolios et ses dépôts mis en avant via leur colonne user_id
    .select("name, job, bio, github_username, github_login, portfolios(id, title, likes, themes(label)), featured_repos(id, repo)")
    .eq("id", id)
    .order("created_at", { referencedTable: "featured_repos" })
    .maybeSingle()

  // id mal formé ou inconnu → 404 ; toute autre erreur (réseau, base) → error.tsx avec « Try again »
  if (error && !isMalformedId(error)) throw loadError("the profile", error)
  if (!user) notFound()

  // vérifié seulement si le pseudo affiché est celui donné par GitHub à la connexion
  const githubVerified = sameLogin(user.github_username, user.github_login)

  return (
    <div>
      <header className="flex flex-col gap-3">
        {user.job && <p className="font-label text-sm text-accent">{user.job}</p>}
        <h1 className="text-3xl font-semibold tracking-tight break-words sm:text-4xl">{user.name}</h1>
        {user.bio && <p className="max-w-2xl whitespace-pre-line break-words text-muted">{user.bio}</p>}
      </header>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">Portfolios</h2>
        {user.portfolios.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">No portfolio yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {user.portfolios.map((portfolio) => (
              <li key={portfolio.id}>
                <PortfolioCard id={portfolio.id} title={portfolio.title} theme={portfolio.themes?.label} likes={portfolio.likes}/>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* API externe : dépôts GitHub choisis par l'utilisateur, infos récupérées sur GitHub */}
      {(user.featured_repos.length > 0 || user.github_username) && (
        <Suspense fallback={<FeaturedReposSkeleton />}>
          <FeaturedRepos repos={user.featured_repos} username={user.github_username} verified={githubVerified} />
        </Suspense>
      )}

      <Link href="/users"
            className="mt-10 inline-block text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
        ← All users
      </Link>
    </div>
  )
}
