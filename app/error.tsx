"use client"   // error boundaries must be Client Components

import RouteError from "@/components/RouteError"

// Any page without its own error.tsx (home page, sign-in…), and errors of app/dashboard/layout.tsx
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <RouteError error={error} retry={retry}
                    title="This page could not be loaded"
                    message="It is probably a temporary problem on our side. Please try again in a moment."/>
    )
}
