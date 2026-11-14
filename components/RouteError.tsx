"use client"

import { useEffect } from "react"
import Link from "next/link"

type Props = {
    error: unknown
    retry: () => void
    title: string
    message: string
    backHref?: string
    backLabel?: string
}

// Shared by the error.tsx files: same layout as the custom 404 page.
// The error message is never shown: in production, Next replaces the message of a server error
// by a generic one, and the digest is the reference that matches the server logs.
export default function RouteError({ error, retry, title, message, backHref = "/", backLabel = "Back to home" }: Props) {
    useEffect(() => {
        console.error(error)   // not hidden: kept in the browser console for debugging
    }, [error])

    const digest = error instanceof Error && "digest" in error ? String(error.digest) : null

    return (
        <section className="flex flex-col items-start gap-6 pt-6">
            <p className="font-label text-sm text-accent">Something went wrong</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            <p className="max-w-xl text-muted">{message}</p>
            <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => retry()}
                        className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 motion-reduce:transition-none">
                    Try again
                </button>
                <Link href={backHref}
                      className="rounded-full border border-line bg-surface px-5 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none">
                    {backLabel}
                </Link>
            </div>
            {digest && <p className="font-label text-xs text-muted">Reference: {digest}</p>}
        </section>
    )
}
