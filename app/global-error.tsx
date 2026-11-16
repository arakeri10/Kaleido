"use client"   // error boundaries must be Client Components

import "@/styles/globals.css"
import RouteError from "@/components/RouteError"
import { defaultTheme, themeScript } from "@/utils/themes"

// Last resort, when the root layout itself fails: it replaces the whole document,
// so it brings its own <html>, <body>, styles and saved theme (no header, no footer).
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <html lang="en" data-theme={defaultTheme} suppressHydrationWarning>
        <head>
            <title>Something went wrong · Kaleido</title>
            <script dangerouslySetInnerHTML={{ __html: themeScript }}/>
        </head>
        <body className="min-h-screen bg-page text-ink font-body">
        <main className="mx-auto w-full max-w-5xl px-6 py-10">
            <RouteError error={error} retry={retry}
                        title="Kaleido could not be loaded"
                        message="Something went wrong on our side. Please try again in a moment."/>
        </main>
        </body>
        </html>
    )
}
