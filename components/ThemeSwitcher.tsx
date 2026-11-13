"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { defaultTheme, isThemeId, type ThemeId, themes, themeStorageKey } from "@/utils/themes"

const themeChangeEvent = "themechange"

function readSavedTheme() {
    try {
        const saved = localStorage.getItem(themeStorageKey)
        return isThemeId(saved) ? saved : defaultTheme
    } catch {
        return defaultTheme
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener(themeChangeEvent, onChange)
    // "storage" fires when another tab changes the theme
    window.addEventListener("storage", onChange)
    return () => {
        window.removeEventListener(themeChangeEvent, onChange)
        window.removeEventListener("storage", onChange)
    }
}

export default function ThemeSwitcher() {
    // The server can't read localStorage: it renders the default theme, the browser then reads the saved one.
    const theme = useSyncExternalStore(subscribe, readSavedTheme, () => defaultTheme)

    // The inline script in app/layout.tsx sets data-theme before the first paint.
    // This keeps it in sync afterwards, and restores it after React's Strict Mode remount in development.
    useLayoutEffect(() => {
        const applySavedTheme = () => document.documentElement.setAttribute("data-theme", readSavedTheme())
        applySavedTheme()
        return subscribe(applySavedTheme)
    }, [])

    const [isOpen, setIsOpen] = useState(false)
    // The theme the menu was opened from. The menu lists the others, and this stays fixed
    // while the menu fades out, so the list doesn't change under the user's eyes after a pick.
    const [openedFrom, setOpenedFrom] = useState<ThemeId>(defaultTheme)
    const rootRef = useRef<HTMLDivElement>(null)
    const toggleRef = useRef<HTMLButtonElement>(null)
    const menuId = useId()

    // While the menu is open, a click outside it or the Escape key closes it
    useEffect(() => {
        if (!isOpen) return
        function onPointerDown(event: PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
        }
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "Escape") return
            setIsOpen(false)
            toggleRef.current?.focus()
        }
        document.addEventListener("pointerdown", onPointerDown)
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("pointerdown", onPointerDown)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [isOpen])

    function toggleMenu() {
        if (!isOpen) setOpenedFrom(theme)
        setIsOpen(!isOpen)
    }

    function changeTheme(value: string) {
        if (!isThemeId(value)) return
        try {
            localStorage.setItem(themeStorageKey, value)
        } catch {
            // storage blocked: apply the theme for this visit only, without the event that would read storage back
            document.documentElement.setAttribute("data-theme", value)
            return
        }
        window.dispatchEvent(new Event(themeChangeEvent))
    }

    function pickTheme(value: ThemeId) {
        changeTheme(value)
        setIsOpen(false)
        // the clicked option is about to be hidden: give focus back to the button
        toggleRef.current?.focus()
    }

    const current = themes.find((option) => option.id === theme)

    return (
        <div ref={rootRef} className="relative self-start sm:self-auto">
            <button
                ref={toggleRef}
                type="button"
                aria-label={`Theme: ${current?.label}`}
                aria-expanded={isOpen}
                aria-controls={menuId}
                onClick={toggleMenu}
                className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink transition-colors duration-200 hover:border-accent motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <Swatch id={theme}/>
                <span>{current?.label}</span>
                <svg viewBox="0 0 12 12" aria-hidden="true"
                     className={`size-3 text-muted transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}>
                    {/* points up: the menu opens above the button */}
                    <path d="M3 7.5 6 4.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="1.5"
                          strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </button>

            {/* Always rendered so it can fade in and out; inert keeps it out of the Tab order while closed */}
            <ul
                id={menuId}
                inert={!isOpen}
                className={`absolute bottom-full left-0 sm:left-auto sm:right-0 mb-2 min-w-full w-max origin-bottom rounded-2xl border border-line bg-surface p-1 shadow-lg transition duration-200 ease-out motion-reduce:transition-none ${
                    isOpen ? "opacity-100 translate-y-0 scale-100" : "pointer-events-none opacity-0 translate-y-1 scale-95"
                }`}
            >
                {themes.filter((option) => option.id !== openedFrom).map((option) => (
                    <li key={option.id}>
                        <button
                            type="button"
                            onClick={() => pickTheme(option.id)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-xs text-muted transition-colors duration-200 hover:bg-page hover:text-ink motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                            <Swatch id={option.id}/>
                            {option.label}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}

// data-theme on the swatch gives it that theme's colors, whatever the current theme
function Swatch({ id }: { id: ThemeId }) {
    return <span data-theme={id} aria-hidden="true"
                 className="size-3 shrink-0 rounded-full ring-1 ring-line bg-linear-to-br from-page from-50% to-accent to-50%"/>
}
