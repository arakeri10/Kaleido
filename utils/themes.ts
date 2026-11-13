// Themes offered by the selector. Each id matches a [data-theme="..."] block in styles/globals.css.
export const themes = [
    { id: "console", label: "Console" },
    { id: "cyan", label: "Cyan nuit" },
    { id: "bleu", label: "Bleu de travail" },
] as const

export type ThemeId = (typeof themes)[number]["id"]

export const defaultTheme: ThemeId = "console"
export const themeStorageKey = "theme"

const themeIds: readonly string[] = themes.map((theme) => theme.id)

export function isThemeId(value: string | null): value is ThemeId {
    return value !== null && themeIds.includes(value)
}

// Runs in <head> before the first paint, so a saved theme shows up without a flash of the default one.
export const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(${JSON.stringify(themeIds)}.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`
