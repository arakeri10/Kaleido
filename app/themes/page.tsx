// app/themes/page.tsx
import Link from "next/link"
import { getThemes } from "@/utils/themes"

// SSG : aucune donnée dynamique, la page est générée une seule fois au build
export default async function ThemesPage() {
  const themes = await getThemes()

  return (
    <>
      <h1 className="text-2xl font-bold">Themes</h1>

      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {themes.map((theme) => (
          <li
            key={theme.slug}
            className="rounded border p-4"
            style={{ background: theme.colors.background, color: theme.colors.text }}
          >
            <Link href={`/themes/${theme.slug}`} className="font-bold underline">
              {theme.name}
            </Link>
            <p className="mt-2 text-sm">{theme.description}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
