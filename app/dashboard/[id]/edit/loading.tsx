import { FormSkeleton, LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// /dashboard/[id]/edit: the portfolio form, then the delete button
export default function Loading() {
    return (
        <LoadingRegion label="Loading the portfolio" className="mx-auto flex max-w-xl flex-col gap-6">
            <Skeleton className="h-4 w-24"/>
            <TitleSkeleton width="w-56"/>
            <FormSkeleton/>
            <Skeleton className="h-10 w-44 rounded-full"/>
        </LoadingRegion>
    )
}
