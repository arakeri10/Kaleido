// app/portfolios/page.tsx
import Link from "next/link"
import { connection } from "next/server"
import { supabase } from '@/lib/supabase'

export default async function PortfoliosPage() {
  // SSR : la page est rendue à chaque requête pour afficher une liste à jour
  await connection()
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('id, title, profiles(name)')   // auteur via user_id → profiles

  return (
    <>
      <h1 className="text-2xl font-bold">Portfolios</h1>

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
