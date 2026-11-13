"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type FormState = { error: string } | null

// title and theme are required; the author is never read from the form (database default: auth.uid())
function readPortfolio(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim()
    const description = String(formData.get("description") ?? "").trim()
    const theme_id = String(formData.get("theme_id") ?? "")
    if (!title || title.length > 100 || description.length > 500 || !theme_id) return null
    return { title, description: description || null, theme_id }
}

export async function createPortfolio(_state: FormState, formData: FormData): Promise<FormState> {
    const portfolio = readPortfolio(formData)
    if (!portfolio) return { error: "Give your portfolio a title (100 characters max) and a theme." }

    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").insert(portfolio).select("user_id").single()
    if (error) return { error: "The portfolio could not be created. Please sign in again and retry." }

    // ISR pages that list portfolios: the home page and the author's profile
    revalidatePath("/")
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}

// id is bound on the server (updatePortfolio.bind(null, id)); RLS updates the row only for its author
export async function updatePortfolio(id: string, _state: FormState, formData: FormData): Promise<FormState> {
    const portfolio = readPortfolio(formData)
    if (!portfolio) return { error: "Give your portfolio a title (100 characters max) and a theme." }

    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").update(portfolio).eq("id", id).select("user_id").maybeSingle()
    if (error || !data) return { error: "The portfolio could not be saved. Please sign in again and retry." }

    revalidatePath("/")
    revalidatePath(`/portfolios/${id}`)
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}

// id is bound on the server (deletePortfolio.bind(null, id)); RLS deletes the row only for its author
export async function deletePortfolio(id: string): Promise<FormState> {
    const supabase = await createClient()
    const { data, error } = await supabase.from("portfolios").delete().eq("id", id).select("user_id").maybeSingle()
    if (error || !data) return { error: "The portfolio could not be deleted. Please sign in again and retry." }

    revalidatePath("/")
    revalidatePath(`/portfolios/${id}`)
    revalidatePath(`/users/${data.user_id}`)
    redirect("/dashboard")
}
