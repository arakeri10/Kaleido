"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export type NavLink = { href: string, label: string }

export default function Nav({ links, label }: { links: NavLink[], label: string }) {
    // usePathname needs the browser's URL, hence "use client" on this component
    const pathname = usePathname()

    return (
        <nav aria-label={label} className="flex flex-wrap items-center gap-x-4 gap-y-2 md:gap-x-6 text-sm">
            {links.map((link) => {
                // "/" would match every page, so the home link is active only on "/" itself
                const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)
                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`transition-colors duration-200 motion-reduce:transition-none ${isActive ? "text-accent" : "text-muted hover:text-ink"}`}
                    >
                        {link.label}
                    </Link>
                )
            })}
        </nav>
    )
}
