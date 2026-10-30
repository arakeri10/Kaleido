// app/portfolios/[id]/page.tsx
export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <h1 className="wt-title">Portfolio {id}</h1>
}
