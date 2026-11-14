import { FormSkeleton, LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// /dashboard/new: the portfolio form (title, description, theme, GitHub repository)
export default function Loading() {
    return (
        <LoadingRegion label="Loading the form" className="mx-auto flex max-w-xl flex-col gap-6">
            <Skeleton className="h-4 w-24"/>
            <TitleSkeleton width="w-56"/>
            <FormSkeleton/>
        </LoadingRegion>
    )
}
