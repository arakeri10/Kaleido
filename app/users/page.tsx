// app/users/page.tsx
import Link from "next/link"
import { users } from "./data"

export const dynamic = "force-dynamic"

export default function PortfoliosPage() {
  return (
    <div>
      <h1 className="wt-title">Users</h1>

      {users.map((user) => (
        <div key={user.id}>
          <h2>{user.name}</h2>
          <p>{user.job}</p>

          <Link href={`/users/${user.id}`} className="text-accent hover:underline">
            Voir le profil
          </Link>
        </div>
      ))}
    </div>
  )
}