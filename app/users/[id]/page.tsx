import Link from "next/link"
import { notFound } from "next/navigation"
import { users } from "../data"

// ISR : permet de régénérer la fiche après 60 secondes.
export const revalidate = 60

export function generateStaticParams() {
  return users.map((user) => ({
    id: user.id,
  }))
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const user = users.find((user) => user.id === id)

  if (!user) {
    notFound()
  }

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

      <Link href="/users" className="text-accent hover:underline">Retour aux utilisateurs</Link>
    </div>
  )
}