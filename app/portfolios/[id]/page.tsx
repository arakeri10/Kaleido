// app/portfolios/[id]/page.tsx
import { getPortfolio, getPortfolios } from "@/utils/portfolios"
import LikeButton from "./LikeButton"
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// ISR : la page est mise en cache puis régénérée au plus toutes les 60 secondes
export const revalidate = 60

// Les portfolios connus sont générés au build, les autres à la première visite
export async function generateStaticParams() {
  const portfolios = await getPortfolios()
  return portfolios.map((portfolio) => ({ id: portfolio.id }))
}

export default async function PortfolioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

    const { data: portfolio, error } = await supabase
        .from('portfolios')
        .select('*, profiles(name), themes(label)')   // jointures via les clés étrangères
        .eq('id', id)
        .maybeSingle()

    if (error || !portfolio) notFound()   // un id mal formé renvoie aussi une erreur → 404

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

