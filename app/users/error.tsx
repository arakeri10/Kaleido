"use client"   // error boundaries must be Client Components

import RouteError from "@/components/RouteError"

// /users and /users/[id]: the profiles could not be read from the database
export default function UsersError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <RouteError error={error} retry={retry}
                    title="Profiles could not be loaded"
                    message="We could not reach the user profiles right now. Please try again in a moment."
                    backHref="/portfolios" backLabel="Browse portfolios"/>
    )
}
