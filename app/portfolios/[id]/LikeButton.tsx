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
      className="mt-4 rounded bg-gray-900 px-4 py-2 text-white"
    >
      ♥ {likes}
    </button>
  )
}
