import { CardGridSkeleton, LoadingRegion, Skeleton, TitleSkeleton } from "@/components/Skeleton"

// widths of the theme filter pills ("All", then the themes)
const pillWidths = ["w-12", "w-16", "w-20", "w-14", "w-16", "w-18"]

// /portfolios: title, theme filters and the grid of cards
export default function Loading() {
    return (
        <LoadingRegion label="Loading the portfolios" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <TitleSkeleton width="w-44"/>
                <Skeleton className="h-4 w-56"/>
            </div>
            <div className="flex flex-wrap gap-2">
                {pillWidths.map((width, n) => <Skeleton key={n} className={`h-8 rounded-full ${width}`}/>)}
            </div>
            <CardGridSkeleton/>
        </LoadingRegion>
    )
}
