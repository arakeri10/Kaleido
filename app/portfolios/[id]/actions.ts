"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type LikeState = { liked: boolean, likes: number } | { error: "signin" | "failed" }

// the like belongs to the signed-in user (database default auth.uid()); RLS lets them remove only their own
export async function toggleLike(portfolioId: string): Promise<LikeState> {
    const supabase = await createClient()
    const { data: claims } = await supabase.auth.getClaims()
    if (!claims) return { error: "signin" }

    // remove the like if it exists, otherwise add it
    const { data: removed, error: deleteError } = await supabase.from("likes").delete().eq("portfolio_id", portfolioId).select("portfolio_id")
    if (deleteError) return { error: "failed" }
    const liked = removed.length === 0
    if (liked) {
        const { error } = await supabase.from("likes").insert({ portfolio_id: portfolioId })
        if (error) return { error: "failed" }
    }

    // the counter kept up to date by the trigger, and the author whose profile lists this portfolio
    const { data: portfolio } = await supabase.from("portfolios").select("likes, user_id").eq("id", portfolioId).single()
    if (!portfolio) return { error: "failed" }

    // ISR pages that show this counter
    revalidatePath(`/portfolios/${portfolioId}`)
    revalidatePath("/")
    revalidatePath(`/users/${portfolio.user_id}`)
    return { liked, likes: portfolio.likes }
}