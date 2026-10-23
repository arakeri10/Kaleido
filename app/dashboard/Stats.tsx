export default async function Stats() {
  // Simulation d'un appel à la base de données
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const stats = {
    views: 1254,
    visitors: 4,
  };

  return (
    <section>
      <h2>Statistiques</h2>

      <p>Nombre de vues : {stats.views}</p>
      <p>Nombre de visiteurs : {stats.visitors}</p>
    </section>
  );
}
