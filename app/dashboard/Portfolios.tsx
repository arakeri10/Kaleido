export default async function Portfolios() {
  // Simulation d'un appel à la base de données
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const portfolios = [
    { id: 1, name: "Portfolio développeur" },
    { id: 2, name: "Portfolio photographe" },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Mes portfolios</h2>

      <ul className="divide-y divide-gray-100">
        {portfolios.map((portfolio) => (
          <li
            key={portfolio.id}
            className="flex items-center gap-3 py-3 text-gray-700"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-sm font-medium text-white">
              {portfolio.name.split(" ").pop()?.charAt(0).toUpperCase()}
            </span>
            {portfolio.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
