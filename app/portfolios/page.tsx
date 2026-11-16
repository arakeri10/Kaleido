// app/portfolios/page.tsx
import Link from "next/link"
import { connection } from "next/server"
import { supabase } from '@/lib/supabase'
import { loadError } from "@/lib/errors"
import PortfolioCard from "@/components/PortfolioCard"

export const metadata = { title: "Portfolios" }

// filter button, highlighted when its theme is the selected one
const filterClass = (active: boolean) =>
  `block rounded-full border bg-surface px-4 py-1.5 font-label text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none ${
    active ? "border-accent text-accent" : "border-line"
  }`

export default async function PortfoliosPage({ searchParams }: { searchParams: Promise<{ theme?: string | string[] }> }) {
  // SSR : la page est rendue à chaque requête pour afficher une liste à jour
  await connection()
  const { theme } = await searchParams
  const selectedTheme = typeof theme === "string" ? theme : undefined

  const { data: themes, error: themesError } = await supabase.from('themes').select('id, label').order('label')
  if (themesError) throw loadError("the themes", themesError)

  let query = supabase
    .from('portfolios')
    .select('id, title, likes, profiles(name), themes(label)')   // auteur et thème via les clés étrangères
    .order('likes', { ascending: false })
  if (selectedTheme) query = query.eq('theme_id', selectedTheme)   // filtre : /portfolios?theme=photo
  const { data: portfolios, error } = await query
  if (error) throw loadError("the portfolios", error)

  const selectedLabel = themes.find((item) => item.id === selectedTheme)?.label

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Portfolios</h1>
        <p className="text-muted">
          {portfolios.length} portfolio{portfolios.length === 1 ? "" : "s"}
          {selectedLabel ? ` with the ${selectedLabel} theme` : " from the community"}
        </p>
      </div>

      <nav aria-label="Filter by theme">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/portfolios" aria-current={selectedTheme ? undefined : "page"} className={filterClass(!selectedTheme)}>
              All
            </Link>
          </li>
          {themes.map((theme) => (
            <li key={theme.id}>
              <Link href={`/portfolios?theme=${theme.id}`}
                    aria-current={theme.id === selectedTheme ? "page" : undefined}
                    className={filterClass(theme.id === selectedTheme)}>
                {theme.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {portfolios.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-muted">
          No portfolio found{selectedLabel ? ` with the ${selectedLabel} theme` : ""}.{" "}
          {selectedTheme && <Link href="/portfolios" className="text-accent hover:underline">Show all portfolios</Link>}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portfolios.map((portfolio) => (
            <li key={portfolio.id}>
              <PortfolioCard id={portfolio.id} title={portfolio.title} theme={portfolio.themes?.label}
                             author={portfolio.profiles?.name} likes={portfolio.likes}/>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
