import type { ReactNode } from "react"
import { IBM_Plex_Sans, JetBrains_Mono, Sora } from "next/font/google"
import "@/styles/globals.css"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { defaultTheme, themeScript } from "@/utils/themes"

const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-jetbrains-mono" })
// Sora is only used by the "Work Blue" theme
const sora = Sora({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-sora" })
// each page can export its own title: "Portfolios · Kaleido"
export const metadata = {
    title: { default: "Kaleido", template: "%s · Kaleido" },
    description: "Create a portfolio in minutes, share it with one link, and explore what other creators are building.",
}

export default function RootLayout({
                                       children,
                                   }: {
    children: ReactNode
}) {
    return (
        // suppressHydrationWarning: the inline script may change data-theme before React hydrates
        <html lang="en" data-theme={defaultTheme} className={`${plexSans.variable} ${jetbrainsMono.variable} ${sora.variable}`}
              suppressHydrationWarning>
        <head>
            <script dangerouslySetInnerHTML={{ __html: themeScript }}/>
        </head>
        <body className="min-h-screen flex flex-col bg-page text-ink font-body">
        {/* keyboard users can jump over the header; visible only when focused */}
        <a href="#main"
           className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page">
            Skip to content
        </a>
        <Header title="Kaleido"/>
        <main id="main" className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">{children}</main>
        <Footer title="Kaleido"/>
        </body>
        </html>
    )
}
