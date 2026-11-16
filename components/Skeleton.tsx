// Loading placeholders for the loading.tsx files: same shapes, spacing and theme tokens as the real pages.
// No <h1> on purpose: the real title arrives with the page (the route tests read the first <h1>).
import type { ReactNode } from "react"

export function Skeleton({ className = "" }: { className?: string }) {
    return <div aria-hidden="true" className={`animate-pulse rounded bg-line motion-reduce:animate-none ${className}`}/>
}

// announces the loading to screen readers, once, instead of reading every placeholder
export function LoadingRegion({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div role="status" aria-live="polite" className={className}>
            <span className="sr-only">{label}</span>
            {children}
        </div>
    )
}

export function TitleSkeleton({ width = "w-48" }: { width?: string }) {
    return <Skeleton className={`h-9 ${width} max-w-full`}/>
}

// card with a label, a title and a meta line, like the portfolio and user cards
export function CardSkeleton() {
    return (
        <div className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
            <Skeleton className="h-3 w-16"/>
            <Skeleton className="h-5 w-3/4"/>
            <Skeleton className="mt-4 h-3 w-1/2"/>
        </div>
    )
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }, (_, n) => <CardSkeleton key={n}/>)}
        </div>
    )
}

// labelled fields and a submit button, like PortfolioForm
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
    return (
        <div className="flex flex-col gap-4">
            {Array.from({ length: fields }, (_, n) => (
                <div key={n} className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-24"/>
                    <Skeleton className={n === 1 ? "h-24 w-full" : "h-10 w-full"}/>
                </div>
            ))}
            <Skeleton className="h-10 w-40 rounded-full"/>
        </div>
    )
}
