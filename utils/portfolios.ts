// utils/portfolios.ts
export type Portfolio = {
  id: string
  name: string
  owner: string
  theme: string
  description: string
}

// Données simulées en attendant la base de données
const portfolios: Portfolio[] = [
  {
    id: "1",
    name: "Portfolio développeur",
    owner: "Alice",
    theme: "minimal",
    description: "Projets web, open source et expériences professionnelles.",
  },
  {
    id: "2",
    name: "Portfolio photographe",
    owner: "Sam",
    theme: "photo",
    description: "Une sélection de photos de voyage et de portraits.",
  },
]

export async function getPortfolios(): Promise<Portfolio[]> {
  return portfolios
}

export async function getPortfolio(id: string): Promise<Portfolio | undefined> {
  return portfolios.find((portfolio) => portfolio.id === id)
}