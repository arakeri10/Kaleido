import { LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// /dashboard: title, the two buttons and the cards
// (the session is checked in layout.tsx first, so that signed-out visitors get a real redirect)
export default function Loading() {
    return (
        <LoadingRegion label="Loading your dashboard" className="mx-auto max-w-5xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <TitleSkeleton width="w-44"/>
                    <Skeleton className="h-4 w-64 max-w-full"/>
                </div>
                <div className="flex gap-3">
                    <Skeleton className="h-9 w-36 rounded-full"/>
                    <Skeleton className="h-9 w-32 rounded-full"/>
                </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
                {[0, 1, 2].map((n) => (
                    <div key={n} className="rounded-2xl border border-line bg-surface p-6">
                        <Skeleton className="mb-4 h-6 w-40"/>
                        <div className="space-y-3">
                            <Skeleton className="h-4 w-full"/>
                            <Skeleton className="h-4 w-2/3"/>
                        </div>
                    </div>
                ))}
            </div>
        </LoadingRegion>
    )
}
