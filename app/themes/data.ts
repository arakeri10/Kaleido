// app/themes/data.ts
// What a portfolio is about. Not the color themes of utils/themes.ts.

type PortfolioTheme = {
  id: string
  label: string
}

export const portfolioThemes: PortfolioTheme[] = [
  { id: "tech", label: "Tech" },
  { id: "design", label: "Design" },
  { id: "photo", label: "Photo" },
  { id: "art", label: "Art" },
  { id: "fashion", label: "Fashion" },
]
