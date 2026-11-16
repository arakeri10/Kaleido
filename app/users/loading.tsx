import { CardGridSkeleton, LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// /users: title and the grid of user cards
export default function Loading() {
    return (
        <LoadingRegion label="Loading the users" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <TitleSkeleton width="w-28"/>
                <Skeleton className="h-4 w-60"/>
            </div>
            <CardGridSkeleton/>
        </LoadingRegion>
    )
}
