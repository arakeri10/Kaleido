// app/portfolios/[id]/LikeButton.tsx
"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { toggleLike } from "./actions"

// Client component: only this button is hydrated, the rest of the page stays static (ISR)
export default function LikeButton({ portfolioId, initialLikes }: { portfolioId: string, initialLikes: number }) {
  const router = useRouter()
  const [likes, setLikes] = useState(initialLikes)
  const [liked, setLiked] = useState(false)
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()

  // has the signed-in user already liked it? RLS returns only their own likes; visitors skip the request
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return
      const { data } = await supabase.from("likes").select("portfolio_id").eq("portfolio_id", portfolioId).maybeSingle()
      setLiked(data !== null)
    })
  }, [portfolioId])

  function onClick() {
    startTransition(async () => {
      const result = await toggleLike(portfolioId)
      if ("error" in result) {
        if (result.error === "signin") router.push("/login")
        else setFailed(true)
        return
      }
      setFailed(false)
      setLiked(result.liked)
      setLikes(result.likes)
    })
  }

  return (
      <div className="flex flex-col items-start gap-2">
        <button
            type="button"
            onClick={onClick}
            disabled={pending}
            aria-pressed={liked}
            aria-label={`Like this portfolio (${likes} likes)`}
            className={`rounded-full border bg-surface px-4 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent disabled:opacity-60 motion-reduce:transition-none ${liked ? "border-accent text-accent" : "border-line"}`}
        >
          <span aria-hidden="true">{liked ? "♥" : "♡"}</span> {likes}
        </button>
        {failed && <p role="alert" className="text-sm text-muted">The like could not be saved. Please retry.</p>}
      </div>
  )
}