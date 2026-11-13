"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function signInWithProvider(formData: FormData) {
    const provider = formData.get("provider")
    if (provider !== "github" && provider !== "discord") redirect("/login?error=oauth")

    const supabase = await createClient()
    const origin = (await headers()).get("origin")
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${origin}/auth/callback` },
    })
    if (error) redirect("/login?error=oauth")
    redirect(data.url)
}
