// app/not-found.tsx
import Link from "next/link"

// Shown inside the root layout for unknown URLs and for every notFound() call
export default function NotFound() {
  return (
    <section className="flex flex-col items-start gap-6 pt-6">
      <p className="font-label text-sm text-accent">Error 404</p>
      <h1 className="text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-xl text-muted">
        This page does not exist or has been moved. Check the address, or go back to the portfolios.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/"
              className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 motion-reduce:transition-none">
          Back to home
        </Link>
        <Link href="/portfolios"
              className="rounded-full border border-line bg-surface px-5 py-2 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none">
          Browse portfolios
        </Link>
      </div>
    </section>
  )
}
