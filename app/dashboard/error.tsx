"use client"   // error boundaries must be Client Components

import RouteError from "@/components/RouteError"

// the dashboard pages (home, new, edit, profile settings); the forms show their own errors in the page
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <RouteError error={error} retry={retry}
                    title="Your dashboard could not be loaded"
                    message="Your portfolios are safe, but we could not load this page right now. Please try again in a moment."/>
    )
}
