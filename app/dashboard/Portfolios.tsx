import Link from "next/link";
import { getPortfolios } from "@/utils/portfolios";

export default async function Portfolios() {
  // Simulation d'un appel lent à la base de données (pour voir le streaming)
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const portfolios = await getPortfolios();

  return (
    <section>
      <h2>Mes portfolios</h2>

      <ul>
        {portfolios.map((portfolio) => (
          <li key={portfolio.id}>
            <Link href={`/portfolios/${portfolio.id}`}>{portfolio.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}