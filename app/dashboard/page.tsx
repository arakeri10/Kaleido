// app/dashboard/page.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Portfolios from "./Portfolios";
import Stats from "./Stats";
import GithubCard from "./GithubCard";
import Link from "next/link";

export const metadata = { title: "Dashboard" };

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
    // reads the session cookies: the page is rendered for each request (SSR + Streaming)
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data) redirect("/login");
    const userId = data.claims.sub;

    return (
        <div className="mx-auto max-w-5xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
                    <p className="mt-1 text-muted">Welcome to your personal space!</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Link href="/dashboard/profile"
                          className="rounded-full border border-line bg-surface px-5 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none">
                        Profile settings
                    </Link>
                    <Link href="/dashboard/new"
                          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 motion-reduce:transition-none">
                        New portfolio
                    </Link>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Suspense fallback={<CardSkeleton label="Loading portfolios..." />}>
                    <Portfolios userId={userId} />
                </Suspense>

                <Suspense fallback={<CardSkeleton label="Loading statistics..." />}>
                    <Stats userId={userId} />
                </Suspense>

                <Suspense fallback={<CardSkeleton label="Loading GitHub settings..." />}>
                    <GithubCard userId={userId} />
                </Suspense>
            </div>
        </div>
    );
}
