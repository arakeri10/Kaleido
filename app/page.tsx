// app/page.tsx
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { loadError } from "@/lib/errors"
import PortfolioCard from "@/components/PortfolioCard"

const steps = [
  { title: "Create an account", text: "Sign up in a few seconds with your email or GitHub." },
  { title: "Build your portfolio", text: "Add your projects, pick a theme and tell your story." },
  { title: "Share it", text: "Send one link to recruiters, clients or friends." },
]

// ISR : régénérée au plus toutes les 60 secondes pour suivre les likes
export const revalidate = 60

export default async function Home() {
  // the 3 most liked portfolios, with their author and theme
  const { data: popularPortfolios, error: portfoliosError } = await supabase
    .from("portfolios")
    .select("id, title, likes, profiles(name), themes(label)")
    .order("likes", { ascending: false })
    .limit(3)
  const { data: portfolioThemes, error: themesError } = await supabase.from("themes").select("id, label").order("label")
  // ISR: if a regeneration fails, Next keeps serving the last good version of the page
  if (portfoliosError) throw loadError("the popular portfolios", portfoliosError)
  if (themesError) throw loadError("the themes", themesError)

  return (
    <div className="flex flex-col gap-20">
      <section className="flex flex-col items-start gap-6 pt-6">
        <p className="font-label text-sm text-accent">Portfolio platform</p>
        <h1 className="max-w-2xl text-4xl sm:text-5xl font-semibold tracking-tight">
          Show your work. Get discovered.
        </h1>
        <p className="max-w-xl text-muted">
          Create a portfolio in minutes, share it with one link, and explore what other creators are building.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/portfolios"
                className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 motion-reduce:transition-none">
            Browse portfolios
          </Link>
          <Link href="/login"
                className="rounded-full border border-line bg-surface px-5 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none">
            Get started
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold">Popular portfolios</h2>
        {popularPortfolios.length === 0 ? (
          <p className="text-muted">No portfolio yet: be the first to create one!</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-3">
            {popularPortfolios.map((portfolio) => (
              <li key={portfolio.id}>
                <PortfolioCard id={portfolio.id} title={portfolio.title} theme={portfolio.themes?.label}
                               author={portfolio.profiles?.name} likes={portfolio.likes}/>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold">Browse by theme</h2>
        <ul className="flex flex-wrap gap-3">
          {portfolioThemes.map((theme) => (
            <li key={theme.id}>
              <Link href={`/portfolios?theme=${theme.id}`}
                    className="block rounded-full border border-line bg-surface px-4 py-1.5 font-label text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none">
                {theme.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2">
              <span className="font-label text-sm text-accent">0{index + 1}</span>
              <span className="font-semibold">{step.title}</span>
              <span className="text-sm text-muted">{step.text}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
