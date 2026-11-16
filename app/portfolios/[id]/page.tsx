// app/portfolios/[id]/page.tsx
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { isMalformedId, loadError } from '@/lib/errors'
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

  // id mal formé ou inconnu → 404 ; toute autre erreur (réseau, base) → error.tsx avec « Try again »
  if (error && !isMalformedId(error)) throw loadError("the portfolio", error)
  if (!portfolio) notFound()

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        {portfolio.themes?.label && (
          <Link href={`/portfolios?theme=${portfolio.theme_id}`}
                className="self-start font-label text-sm text-accent hover:underline">
            {portfolio.themes.label}
          </Link>
        )}
        <h1 className="text-3xl font-semibold tracking-tight break-words sm:text-4xl">{portfolio.title}</h1>
        {portfolio.profiles?.name && (
          <p className="text-muted">
            By{" "}
            <Link href={`/users/${portfolio.user_id}`}
                  className="text-ink transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
              {portfolio.profiles.name}
            </Link>
          </p>
        )}
      </header>

      {portfolio.description
        ? <p className="max-w-2xl whitespace-pre-line break-words">{portfolio.description}</p>
        : <p className="text-muted">No description yet.</p>}

        <LikeButton portfolioId={portfolio.id} initialLikes={portfolio.likes} />

      {/* API externe : dépôt GitHub public lié au portfolio (facultatif) */}
      {portfolio.github_repo && (
        <Suspense fallback={<PortfolioRepoSkeleton />}>
          <PortfolioRepo repo={portfolio.github_repo} />
        </Suspense>
      )}

      <Link href="/portfolios"
            className="self-start text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
        ← All portfolios
      </Link>
    </article>
  )
}
