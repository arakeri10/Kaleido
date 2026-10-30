export default async function Stats() {
  // Simulation d'un appel à la base de données
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const stats = {
    views: 1254,
    visitors: 4,
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Statistiques</h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Nombre de vues</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {stats.views.toLocaleString("fr-FR")}
          </p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Nombre de visiteurs</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {stats.visitors.toLocaleString("fr-FR")}
          </p>
        </div>
      </div>
    </section>
  );
}
