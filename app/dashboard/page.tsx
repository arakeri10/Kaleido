// app/dashboard/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import Portfolios from "./Portfolios";
import Stats from "./Stats";

export default async function DashboardPage() {
  await connection();
  return (
    <main>
      <h1>Dashboard</h1>
      <p>Bienvenue sur ton espace personnel !</p>

      <Suspense fallback={<p>Chargement des portfolios...</p>}>
        <Portfolios />
      </Suspense>

      <Suspense fallback={<p>Chargement des statistiques...</p>}>
        <Stats />
      </Suspense>
    </main>
  );
}
