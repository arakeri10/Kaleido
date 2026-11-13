export default async function Stats() {
  // Simulation d'un appel à la base de données
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const stats = {
    views: 1254,
    visitors: 4,
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="mb-4 text-lg font-semibold">Statistics</h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-page p-4">
          <p className="text-sm text-muted">Views</p>
          <p className="mt-1 text-2xl font-semibold">
            {stats.views.toLocaleString("en-US")}
          </p>
        </div>
        <div className="rounded-lg bg-page p-4">
          <p className="text-sm text-muted">Visitors</p>
          <p className="mt-1 text-2xl font-semibold">
            {stats.visitors.toLocaleString("en-US")}
          </p>
        </div>
      </div>
    </section>
  );
}
