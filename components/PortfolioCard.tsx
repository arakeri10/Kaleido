import Link from "next/link"

type Props = {
    id: string
    title: string
    theme?: string | null
    author?: string | null
    likes?: number
}

// Card of a portfolio, as on the home page: used by the home page, the portfolio list and the profiles
export default function PortfolioCard({ id, title, theme, author, likes }: Props) {
    return (
        <Link href={`/portfolios/${id}`}
              className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-accent motion-reduce:transition-none">
            {theme && <span className="font-label text-xs text-accent">{theme}</span>}
            <span className="font-semibold break-words">{title}</span>
            {(author || likes !== undefined) && (
                <span className="mt-auto flex justify-between gap-4 pt-2 text-sm text-muted">
                    <span className="min-w-0 truncate">{author}</span>
                    {likes !== undefined && <span className="shrink-0" aria-label={`${likes} likes`}>♥ {likes}</span>}
                </span>
            )}
        </Link>
    )
}
