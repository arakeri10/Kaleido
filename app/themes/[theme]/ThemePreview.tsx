// app/themes/[theme]/ThemePreview.tsx
"use client"

import { useState } from "react"
import type { Theme } from "@/utils/themes"

const sections = ["Accueil", "Projets", "Contact"] as const

// Composant client : la prévisualisation est hydratée pour pouvoir naviguer entre les sections
export default function ThemePreview({ colors }: { colors: Theme["colors"] }) {
  const [active, setActive] = useState<(typeof sections)[number]>("Accueil")

  return (
    <div
      className="mt-4 rounded border p-6"
      style={{ background: colors.background, color: colors.text }}
    >
      <nav className="flex gap-4">
        {sections.map((section) => (
          <button
            key={section}
            type="button"
            onClick={() => setActive(section)}
            style={{ color: section === active ? colors.accent : colors.text }}
            className={section === active ? "font-bold underline" : ""}
          >
            {section}
          </button>
        ))}
      </nav>

      <p className="mt-6">Aperçu de la section « {active} » avec ce thème.</p>
    </div>
  )
}
