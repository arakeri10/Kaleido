import Link from "next/link"
import Nav, { type NavLink } from "@/components/Nav"

// No "Home" link: the title in the middle links to "/"
const links: NavLink[] = [
    { href: "/portfolios", label: "Portfolios" },
    { href: "/users", label: "Users" },
]

export default function Header({ title }: { title: string }) {
    return (
        <header className="border-b border-line font-label">
            {/* phones: title on top, links and Login below; from md: links | title | Login */}
            <div className="mx-auto max-w-5xl px-6 py-5 grid grid-cols-2 items-center gap-y-4 md:grid-cols-[1fr_auto_1fr] md:gap-x-8">
                <Link href="/"
                      className="col-span-2 justify-self-center text-2xl md:col-span-1 md:col-start-2 md:row-start-1 md:text-3xl font-semibold tracking-tight">
                    {title}
                </Link>
                <div className="justify-self-start md:col-start-1 md:row-start-1">
                    <Nav links={links} label="Main"/>
                </div>
                {/* lab 9: once logged in, replace Login with a user menu (Mon profil, Dashboard, Logout) */}
                <Link href="/login"
                      className="justify-self-end md:col-start-3 md:row-start-1 rounded-full border border-line bg-surface px-3 py-1 text-sm transition-colors duration-200 motion-reduce:transition-none hover:border-accent hover:text-accent">
                    Login
                </Link>
            </div>
        </header>
    )
}
