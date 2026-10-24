// utils/themes.ts
export type Theme = {
  slug: string
  name: string
  description: string
  colors: {
    background: string
    text: string
    accent: string
  }
}

// Données simulées en attendant la base de données
const themes: Theme[] = [
  {
    slug: "minimal",
    name: "Minimal",
    description: "Un thème sobre et lisible, centré sur le contenu.",
    colors: { background: "#ffffff", text: "#111827", accent: "#2563eb" },
  },
  {
    slug: "photo",
    name: "Photo",
    description: "Un thème sombre qui met en valeur les images.",
    colors: { background: "#0f0f0f", text: "#f5f5f5", accent: "#f59e0b" },
  },
  {
    slug: "pastel",
    name: "Pastel",
    description: "Des couleurs douces pour un portfolio créatif.",
    colors: { background: "#fdf2f8", text: "#4c1d95", accent: "#db2777" },
  },
]

export async function getThemes(): Promise<Theme[]> {
  return themes
}

export async function getTheme(slug: string): Promise<Theme | undefined> {
  return themes.find((theme) => theme.slug === slug)
}