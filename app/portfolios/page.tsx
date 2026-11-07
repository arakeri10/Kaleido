// app/portfolios/page.tsx
import Link from "next/link"
import { connection } from "next/server"
import { getPortfolios } from "@/utils/portfolios"

export default async function PortfoliosPage() {
  // SSR : la page est rendue à chaque requête pour afficher une liste à jour
  await connection()
  const portfolios = await getPortfolios()

  return (
    <>
      <h1 className="text-2xl font-bold">Portfolios</h1>

      <ul className="mt-4 space-y-2">
        {portfolios.map((portfolio) => (
          <li key={portfolio.id}>
            <Link href={`/portfolios/${portfolio.id}`} className="underline">
              {portfolio.name}
            </Link>{" "}
            — {portfolio.owner}
          </li>
        ))}
      </ul>
    </>
  )
}