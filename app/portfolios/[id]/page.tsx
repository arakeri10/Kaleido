// app/portfolios/[id]/page.tsx
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LikeButton from "./LikeButton"
import PortfolioRepo, { PortfolioRepoSkeleton } from "./PortfolioRepo"

// ISR : la page est mise en cache puis régénérée au plus toutes les 60 secondes
export const revalidate = 60

// Les portfolios connus sont générés au build, les autres à la première visite
export async function generateStaticParams() {
  const { data: portfolios } = await supabase.from('portfolios').select('id')
  return (portfolios ?? []).map((portfolio) => ({ id: portfolio.id }))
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
    <section>
      <h1 className="text-2xl font-bold">{portfolio.title}</h1>
      <p className="mt-2">Par {portfolio.profiles?.name} · thème {portfolio.themes?.label}</p>
      {portfolio.description && <p className="mt-2">{portfolio.description}</p>}
      <LikeButton initialLikes={portfolio.likes} />

      {/* API externe : dépôt GitHub public lié au portfolio (facultatif) */}
      {portfolio.github_repo && (
        <Suspense fallback={<PortfolioRepoSkeleton />}>
          <PortfolioRepo repo={portfolio.github_repo} />
        </Suspense>
      )}
    </section>
  )
}
