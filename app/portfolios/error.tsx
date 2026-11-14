"use client"   // error boundaries must be Client Components

import RouteError from "@/components/RouteError"

// /portfolios and /portfolios/[id]: the portfolios could not be read from the database
export default function PortfoliosError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <RouteError error={error} retry={retry}
                    title="Portfolios could not be loaded"
                    message="We could not reach the portfolios right now. Your data is safe: please try again in a moment."/>
    )
}
