import type { ReactNode } from "react"
import { IBM_Plex_Sans, JetBrains_Mono, Sora } from "next/font/google"
import "@/styles/globals.css"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { defaultTheme, themeScript } from "@/utils/themes"

const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-jetbrains-mono" })
// Sora is only used by the "Bleu de travail" theme
const sora = Sora({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-sora" })
export const metadata = { title: "Kaleido" }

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
        <Header title="Kaleido"/>
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">{children}</main>
        <Footer title="Kaleido"/>
        </body>
        </html>
    )
}
