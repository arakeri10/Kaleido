import { LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// /dashboard/profile: the GitHub account card and the featured repositories card
export default function Loading() {
    return (
        <LoadingRegion label="Loading your profile settings" className="mx-auto flex max-w-2xl flex-col gap-6">
            <TitleSkeleton width="w-60"/>
            {[2, 4].map((lines, n) => (
                <div key={n} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
                    <Skeleton className="h-6 w-44"/>
                    {Array.from({ length: lines }, (_, line) => <Skeleton key={line} className="h-10 w-full"/>)}
                </div>
            ))}
        </LoadingRegion>
    )
}
