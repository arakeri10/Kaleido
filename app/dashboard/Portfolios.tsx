import Link from "next/link";
import { getPortfolios } from "@/utils/portfolios";

export default async function Portfolios() {
  // Simulation d'un appel lent à la base de données (pour voir le streaming)
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const portfolios = await getPortfolios();

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Mes portfolios</h2>

      <ul className="divide-y divide-gray-100">
        {portfolios.map((portfolio) => (
          <li key={portfolio.id}>
            <Link href={`/portfolios/${portfolio.id}`}>{portfolio.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
