// app/themes/[theme]/page.tsx
export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ theme: string }>
}) {
  const { theme } = await params
  return <h1 className="wt-title">Thème {theme}</h1>
}
