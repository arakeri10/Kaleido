import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

// the signed-in user's portfolios, newest first
export default async function Portfolios({ userId }: { userId: string }) {
    const supabase = await createClient();
    const { data: portfolios, error } = await supabase
        .from("portfolios")
        .select("id, title")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    return (
        <section className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="mb-4 text-lg font-semibold">My portfolios</h2>

            {error ? (
                <p className="text-sm text-muted">Your portfolios could not be loaded. Please try again later.</p>
            ) : portfolios.length === 0 ? (
                <p className="text-sm text-muted">You have no portfolio yet.</p>
            ) : (
                <ul className="divide-y divide-line">
                    {portfolios.map((portfolio) => (
                        <li key={portfolio.id} className="flex items-center justify-between gap-4 py-2">
                            <Link href={`/portfolios/${portfolio.id}`}
                                  className="min-w-0 truncate transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                                {portfolio.title}
                            </Link>
                            <Link href={`/dashboard/${portfolio.id}/edit`} aria-label={`Edit ${portfolio.title}`}
                                  className="shrink-0 text-sm text-muted transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                                Edit
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
