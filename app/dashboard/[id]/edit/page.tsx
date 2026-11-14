// app/dashboard/[id]/edit/page.tsx
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import PortfolioForm from "../../PortfolioForm"
import { deletePortfolio, updatePortfolio } from "../../actions"
import DeleteButton from "../../DeleteButton"

export default async function EditPortfolioPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")

    // only the author can edit: someone else's portfolio, or an unknown id, is a 404
    const { data: portfolio } = await supabase
        .from("portfolios")
        .select("title, description, theme_id, github_repo")
        .eq("id", id)
        .eq("user_id", data.claims.sub)
        .maybeSingle()
    if (!portfolio) notFound()

    const { data: themes } = await supabase.from("themes").select("id, label").order("label")

    return (
        <section className="mx-auto flex max-w-xl flex-col gap-6">
            <h1 className="text-3xl font-semibold tracking-tight">Edit portfolio</h1>
            <PortfolioForm themes={themes ?? []} portfolio={portfolio} action={updatePortfolio.bind(null, id)} submitLabel="Save changes"/>
            <DeleteButton action={deletePortfolio.bind(null, id)}/>
        </section>
    )
}
