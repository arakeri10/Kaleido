// app/users/page.tsx
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { loadError } from "@/lib/errors"

export const dynamic = "force-dynamic"
export const metadata = { title: "Users" }

export default async function UsersPage() {
  const { data: users, error } = await supabase.from("profiles").select("id, name, job").order("name")
  if (error) throw loadError("the users", error)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted">The creators behind the portfolios.</p>
      </div>

      {users.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-muted">No user yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <li key={user.id}>
              <Link href={`/users/${user.id}`}
                    className="flex h-full flex-col gap-1 rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-accent motion-reduce:transition-none">
                <span className="font-semibold break-words">{user.name}</span>
                <span className="text-sm text-muted">{user.job ?? "No job title yet"}</span>
                <span className="mt-3 font-label text-xs text-accent">View profile →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
