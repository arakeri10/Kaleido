"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

const inputClass = "rounded-lg border border-line bg-surface px-3 py-2 text-sm"
const tabClass = (active: boolean) =>
    `flex-1 rounded-full px-3 py-1.5 text-sm ${active ? "bg-accent font-semibold text-page" : "text-muted hover:text-ink"}`

// Controlled form: sign in or create an account with an email and a password
export default function EmailForm() {
    const router = useRouter()
    const [mode, setMode] = useState<"signin" | "signup">("signin")
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState<string | null>(null)
    const [pending, setPending] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setPending(true)
        setMessage(null)
        const supabase = createClient()
        const { data, error } = mode === "signin"
            ? await supabase.auth.signInWithPassword({ email, password })
            : await supabase.auth.signUp({
                email,
                password,
                options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` },
            })
        setPending(false)
        if (error) return setMessage(error.message)
        if (!data.session) return setMessage("Check your inbox to confirm your email, then sign in.")
        router.push("/dashboard")
        router.refresh()
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex gap-1 rounded-full border border-line bg-surface p-1" role="group" aria-label="Choose an action">
                <button type="button" aria-pressed={mode === "signin"} className={tabClass(mode === "signin")} onClick={() => setMode("signin")}>
                    Sign in
                </button>
                <button type="button" aria-pressed={mode === "signup"} className={tabClass(mode === "signup")} onClick={() => setMode("signup")}>
                    Create an account
                </button>
            </div>

            {mode === "signup" && (
                <label className="flex flex-col gap-1 text-sm">
                    Name
                    <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name"/>
                </label>
            )}
            <label className="flex flex-col gap-1 text-sm">
                Email
                <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email"/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Password
                <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                       autoComplete={mode === "signin" ? "current-password" : "new-password"}/>
            </label>

            {message && <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">{message}</p>}

            <button type="submit" disabled={pending}
                    className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create my account"}
            </button>
        </form>
    )
}
