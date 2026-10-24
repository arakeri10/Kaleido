// app/themes/[theme]/page.tsx
import { getTheme, getThemes } from "@/utils/themes"
import ThemePreview from "./ThemePreview"

// SSG : une page est générée au build pour chaque thème du catalogue
export async function generateStaticParams() {
  const themes = await getThemes()
  return themes.map((theme) => ({ theme: theme.slug }))
}

export default async function ThemePage({
  params,
}: {
  params: Promise<{ theme: string }>
}) {
  const { theme: slug } = await params
  const theme = await getTheme(slug)

  return (
    <>
      <h1 className="text-2xl font-bold">Thème {slug}</h1>

      {theme ? (
        <section className="mt-4">
          <p>{theme.description}</p>
          <ThemePreview colors={theme.colors} />
        </section>
      ) : (
        <p className="mt-4">Ce thème ne fait pas partie du catalogue.</p>
      )}
    </>
  )
}

