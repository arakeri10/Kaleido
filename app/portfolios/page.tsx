// app/portfolios/page.tsx
import Link from "next/link"
import { connection } from "next/server"
import { supabase } from '@/lib/supabase'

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

  const { data: themes } = await supabase.from('themes').select('id, label')

  let query = supabase
    .from('portfolios')
    .select('id, title, profiles(name)')   // auteur via user_id → profiles
  if (selectedTheme) query = query.eq('theme_id', selectedTheme)   // filtre : /portfolios?theme=photo
  const { data: portfolios } = await query

  return (
    <>
      <h1 className="text-2xl font-bold">Portfolios</h1>

      <nav aria-label="Filter by theme" className="mt-4">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/portfolios" aria-current={selectedTheme ? undefined : "page"} className={filterClass(!selectedTheme)}>
              All
            </Link>
          </li>
          {themes?.map((theme) => (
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

      {portfolios?.length === 0 && <p className="mt-4 text-muted">No portfolio found.</p>}

      <ul className="mt-4 space-y-2">
        {portfolios?.map((portfolio) => (
          <li key={portfolio.id}>
            <Link href={`/portfolios/${portfolio.id}`} className="underline">
              {portfolio.title}
            </Link>{" "}
            — {portfolio.profiles?.name}
          </li>
        ))}
      </ul>
    </>
  )
}
