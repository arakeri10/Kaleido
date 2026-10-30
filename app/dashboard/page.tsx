// app/dashboard/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import Portfolios from "./Portfolios";
import Stats from "./Stats";

function CardSkeleton({ label }: { label: string }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 h-6 w-40 animate-pulse rounded bg-gray-200" />
      <div className="space-y-3">
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
      </div>
      <p className="mt-4 text-sm text-gray-400">{label}</p>
    </section>
  );
}

export default async function DashboardPage() {
  await connection();
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-500">Bienvenue sur ton espace personnel !</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Suspense fallback={<CardSkeleton label="Chargement des portfolios..." />}>
          <Portfolios />
        </Suspense>

        <Suspense fallback={<CardSkeleton label="Chargement des statistiques..." />}>
          <Stats />
        </Suspense>
      </div>
    </div>
  );
}
