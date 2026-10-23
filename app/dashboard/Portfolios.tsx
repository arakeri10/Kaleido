export default async function Portfolios() {
  // Simulation d'un appel à la base de données
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const portfolios = [
    { id: 1, name: "Portfolio développeur" },
    { id: 2, name: "Portfolio photographe" },
  ];

  return (
    <section>
      <h2>Mes portfolios</h2>

      <ul>
        {portfolios.map((portfolio) => (
          <li key={portfolio.id}>
            {portfolio.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
