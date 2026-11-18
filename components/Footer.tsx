import Link from "next/link"
import ThemeSwitcher from "@/components/ThemeSwitcher"

export default function Footer({ title }: { title: string }) {
    return (
        <footer className="border-t border-line">
            <div className="mx-auto max-w-5xl px-6 py-5 text-sm text-muted font-label flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>
                    © 2026 {title} · ECE Web Technologies ·{" "}
                    <Link href="/contact" className="transition-colors duration-200 hover:text-accent motion-reduce:transition-none">
                        Contact
                    </Link>
                </span>
                <ThemeSwitcher/>
            </div>
        </footer>
    )
}
