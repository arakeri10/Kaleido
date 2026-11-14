"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

const pillClass =
    "rounded-full border border-line bg-surface px-3 py-1 text-sm transition-colors duration-200 motion-reduce:transition-none hover:border-accent hover:text-accent"

// Client component on purpose: reading the session on the server in the root layout
// would make every page dynamic and lose the ISR of the public pages
export default function UserMenu() {
    const router = useRouter()
    const [email, setEmail] = useState<string | null>(null)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        // fires once with the current session, then on every sign-in / sign-out (other tabs included)
        const { data: { subscription } } = createClient().auth.onAuthStateChange((_event, session) => {
            setEmail(session?.user.email ?? null)
            setReady(true)
        })
        return () => subscription.unsubscribe()
    }, [])

    async function signOut() {
        await createClient().auth.signOut()
        router.push("/")
        router.refresh()
    }

    // nothing until the session is known: avoids showing "Login" for a split second to a signed-in user
    if (!ready) return null

    if (!email) {
        return <Link href="/login" className={pillClass}>Sign in</Link>
    }

    return (
        <div className="flex items-center gap-2">
            <Link href="/dashboard" title="Dashboard" className="max-w-48 truncate text-sm text-muted hover:text-accent">
                {email}
            </Link>
            <button type="button" onClick={signOut} className={pillClass}>Sign out</button>
        </div>
    )
}
