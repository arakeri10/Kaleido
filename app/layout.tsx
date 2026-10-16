import type { ReactNode } from "react"
import "@/styles/globals.css"
import Header from "@/components/Header"

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
        <body>
        <Header title="My Portfolio"/>
        <main className="p-6">{children}</main>
        </body>
        </html>
    )
}