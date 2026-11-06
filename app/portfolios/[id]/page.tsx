// app/portfolios/[id]/page.tsx
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default async function PortfolioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: portfolio, error } = await supabase
    .from('portfolios')
    .select('*, profiles(name), themes(label)')   // jointures via les clés étrangères
    .eq('id', id)
    .maybeSingle()

  if (error || !portfolio) notFound()   // un id mal formé renvoie aussi une erreur → 404
  return <h1 className="wt-title">{portfolio.title}</h1>
}
