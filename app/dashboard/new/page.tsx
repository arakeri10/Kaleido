// app/dashboard/new/page.tsx
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import PortfolioForm from "../PortfolioForm"

export default async function NewPortfolioPage() {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")

    const { data: themes } = await supabase.from("themes").select("id, label").order("label")

    return (
        <section className="mx-auto flex max-w-xl flex-col gap-6">
            <h1 className="text-3xl font-semibold tracking-tight">New portfolio</h1>
            <PortfolioForm themes={themes ?? []}/>
        </section>
    )
}
