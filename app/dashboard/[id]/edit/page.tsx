// app/dashboard/[id]/edit/page.tsx
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { isMalformedId, loadError } from "@/lib/errors"
import PortfolioForm from "../../PortfolioForm"
import { deletePortfolio, updatePortfolio } from "../../actions"
import DeleteButton from "../../DeleteButton"

export const metadata = { title: "Edit portfolio" }

export default async function EditPortfolioPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")

    // only the author can edit: someone else's portfolio, or an unknown id, is a 404
    const { data: portfolio, error } = await supabase
        .from("portfolios")
        .select("title, description, theme_id, github_repo")
        .eq("id", id)
        .eq("user_id", data.claims.sub)
        .maybeSingle()
    // a failure of the database is not a 404: error.tsx offers to try again
    if (error && !isMalformedId(error)) throw loadError("the portfolio", error)
    if (!portfolio) notFound()

    const { data: themes, error: themesError } = await supabase.from("themes").select("id, label").order("label")
    if (themesError) throw loadError("the themes", themesError)

    return (
        <section className="mx-auto flex max-w-xl flex-col gap-6">
            <Link href="/dashboard"
                  className="self-start text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                ← Dashboard
            </Link>
            <h1 className="text-3xl font-semibold tracking-tight">Edit portfolio</h1>
            <PortfolioForm themes={themes} portfolio={portfolio} action={updatePortfolio.bind(null, id)} submitLabel="Save changes"/>
            <DeleteButton action={deletePortfolio.bind(null, id)}/>
        </section>
    )
}
