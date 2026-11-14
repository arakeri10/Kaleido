// app/portfolios/[id]/LikeButton.tsx
"use client"

import { useState } from "react"

// Composant client : seul ce bouton est hydraté, le reste de la page reste statique
export default function LikeButton({ initialLikes }: { initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <button
      type="button"
      onClick={() => setLikes(likes + 1)}
      aria-label={`Like this portfolio (${likes} likes)`}
      className="self-start rounded-full border border-line bg-surface px-4 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none"
    >
      <span aria-hidden="true">♥</span> {likes}
    </button>
  )
}
