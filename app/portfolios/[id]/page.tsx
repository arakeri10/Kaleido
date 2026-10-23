// app/portfolios/[id]/page.tsx
import { getPortfolio, getPortfolios } from "@/utils/portfolios"
import LikeButton from "./LikeButton"

// ISR : la page est mise en cache puis régénérée au plus toutes les 60 secondes
export const revalidate = 60

// Les portfolios connus sont générés au build, les autres à la première visite
export async function generateStaticParams() {
  const portfolios = await getPortfolios()
  return portfolios.map((portfolio) => ({ id: portfolio.id }))
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const portfolio = await getPortfolio(id)

  return (
    <>
      <h1 className="text-2xl font-bold">Portfolio {id}</h1>

      {portfolio ? (
        <section className="mt-4">
          <h2 className="text-xl">{portfolio.name}</h2>
          <p>Par {portfolio.owner} · thème {portfolio.theme}</p>
          <p className="mt-2">{portfolio.description}</p>
          <LikeButton />
        </section>
      ) : (
        <p className="mt-4">Aucun portfolio ne correspond à cet identifiant.</p>
      )}
    </>
  )
}