// app/dashboard/new/page.tsx
import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { loadError } from "@/lib/errors"
import PortfolioForm from "../PortfolioForm"
import { createPortfolio } from "../actions"

export const metadata = { title: "New portfolio" }

export default async function NewPortfolioPage() {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")

    // without the themes the form cannot be submitted: show the error page instead of an empty list
    const { data: themes, error } = await supabase.from("themes").select("id, label").order("label")
    if (error) throw loadError("the themes", error)

    return (
        <section className="mx-auto flex max-w-xl flex-col gap-6">
            <Link href="/dashboard"
                  className="self-start text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                ← Dashboard
            </Link>
            <h1 className="text-3xl font-semibold tracking-tight">New portfolio</h1>
            <PortfolioForm themes={themes} action={createPortfolio} submitLabel="Create the portfolio"/>
        </section>
    )
}
