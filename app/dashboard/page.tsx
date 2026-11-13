// app/dashboard/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import Portfolios from "./Portfolios";
import Stats from "./Stats";

function CardSkeleton({ label }: { label: string }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <div className="mb-4 h-6 w-40 animate-pulse rounded bg-line motion-reduce:animate-none" />
      <div className="space-y-3">
        <div className="h-4 w-full animate-pulse rounded bg-line motion-reduce:animate-none" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-line motion-reduce:animate-none" />
      </div>
      <p className="mt-4 text-sm text-muted">{label}</p>
    </section>
  );
}

export default async function DashboardPage() {
  await connection();
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted">Welcome to your personal space!</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Suspense fallback={<CardSkeleton label="Loading portfolios..." />}>
          <Portfolios />
        </Suspense>

        <Suspense fallback={<CardSkeleton label="Loading statistics..." />}>
          <Stats />
        </Suspense>
      </div>
    </div>
  );
}
