import { CardGridSkeleton, LoadingRegion, Skeleton } from "@/components/Skeleton"

// /users/[id]: job, name, bio, then the portfolios
export default function Loading() {
    return (
        <LoadingRegion label="Loading the profile">
            <div className="flex flex-col gap-3">
                <Skeleton className="h-4 w-24"/>
                <Skeleton className="h-10 w-64 max-w-full"/>
                <Skeleton className="h-4 w-full max-w-xl"/>
                <Skeleton className="h-4 w-2/3 max-w-md"/>
            </div>
            <div className="mt-10 flex flex-col gap-4">
                <Skeleton className="h-6 w-28"/>
                <CardGridSkeleton count={3}/>
            </div>
        </LoadingRegion>
    )
}
