import { createClient } from "@/lib/supabase/server";

// computed from the signed-in user's portfolios
export default async function Stats({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data: portfolios, error } = await supabase
      .from("portfolios")
      .select("likes")
      .eq("user_id", userId);

  const stats = [
    { label: "Portfolios", value: portfolios?.length ?? 0 },
    { label: "Likes received", value: portfolios?.reduce((total, portfolio) => total + portfolio.likes, 0) ?? 0 },
  ];

  return (
      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold">Statistics</h2>

        {error ? (
            <p className="text-sm text-muted">Your statistics could not be loaded. Please try again later.</p>
        ) : (
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                  <div key={stat.label} className="rounded-lg bg-page p-4">
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="mt-1 text-2xl font-semibold">{stat.value.toLocaleString("en-US")}</p>
                  </div>
              ))}
            </div>
        )}
      </section>
  );
}
