import Link from "next/link"

export default function Header({ title }: { title: string }) {
    return (
        <header className="bg-gray-500 text-white p-4 rounded-xl text-2xl font-bold flex items-center justify-between">
            <span className="text-xl font-bold">{title}</span>
            <nav className="flex gap-6">
                <Link href="/">Home</Link>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/portfolios">Portfolios</Link>
                <Link href="/themes">Themes</Link>
                <Link href="/users">Users</Link>
            </nav>
        </header>
    )
}