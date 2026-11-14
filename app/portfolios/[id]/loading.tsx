import { LoadingRegion, Skeleton } from "@/components/Skeleton"

// /portfolios/[id]: theme, title, author, description and the like button
export default function Loading() {
    return (
        <LoadingRegion label="Loading the portfolio" className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
                <Skeleton className="h-4 w-16"/>
                <Skeleton className="h-10 w-2/3 max-w-md"/>
                <Skeleton className="h-4 w-32"/>
            </div>
            <div className="flex max-w-2xl flex-col gap-2">
                <Skeleton className="h-4 w-full"/>
                <Skeleton className="h-4 w-11/12"/>
                <Skeleton className="h-4 w-3/5"/>
            </div>
            <Skeleton className="h-9 w-20 rounded-full"/>
        </LoadingRegion>
    )
}
