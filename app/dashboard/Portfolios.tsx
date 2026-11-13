import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default async function Portfolios() {
  // Simulation d'un appel lent à la base de données (pour voir le streaming)
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const { data: portfolios } = await supabase.from("portfolios").select("id, title");

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="mb-4 text-lg font-semibold">My portfolios</h2>

      <ul className="divide-y divide-line">
        {portfolios?.map((portfolio) => (
          <li key={portfolio.id}>
            <Link href={`/portfolios/${portfolio.id}`}
                  className="block py-2 transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
              {portfolio.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
