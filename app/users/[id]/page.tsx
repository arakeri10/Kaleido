import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { sameLogin } from "@/lib/github"
import FeaturedRepos, { FeaturedReposSkeleton } from "./FeaturedRepos"

// ISR : permet de régénérer la fiche après 60 secondes.
export const revalidate = 60

export async function generateStaticParams() {
  const { data: users } = await supabase.from("profiles").select("id")
  return (users ?? []).map((user) => ({
    id: user.id,
  }))
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data: user, error } = await supabase
    .from("profiles")
    // ses portfolios et ses dépôts mis en avant via leur colonne user_id
    .select("name, job, bio, github_username, github_login, portfolios(id, title), featured_repos(id, repo)")
    .eq("id", id)
    .order("created_at", { referencedTable: "featured_repos" })
    .maybeSingle()

  if (error || !user) {
    notFound()   // un id mal formé renvoie aussi une erreur → 404
  }

  // vérifié seulement si le pseudo affiché est celui donné par GitHub à la connexion
  const githubVerified = sameLogin(user.github_username, user.github_login)

  return (
    <div>
      <h1 className="wt-title">{user.name}</h1>
      <p>{user.job}</p>
      <p>{user.bio}</p>

      <h2>Portfolios</h2>

      {user.portfolios.length === 0 ? (
        <p>Aucun portfolio pour le moment.</p>
      ) : (
        <ul>
          {user.portfolios.map((portfolio) => (
            <li key={portfolio.id}>{portfolio.title}</li>
          ))}
        </ul>
      )}

      {/* API externe : dépôts GitHub choisis par l'utilisateur, infos récupérées sur GitHub */}
      {(user.featured_repos.length > 0 || user.github_username) && (
        <Suspense fallback={<FeaturedReposSkeleton />}>
          <FeaturedRepos repos={user.featured_repos} username={user.github_username} verified={githubVerified} />
        </Suspense>
      )}

      <Link href="/users" className="text-accent hover:underline">Retour aux utilisateurs</Link>
    </div>
  )
}
