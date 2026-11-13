"use client"

import { useActionState } from "react"
import { createPortfolio } from "./actions"

const fieldClass = "rounded-lg border border-line bg-surface px-3 py-2 text-sm"

// works without JavaScript too: the form posts to the Server Action
export default function PortfolioForm({ themes }: { themes: { id: string; label: string }[] }) {
    const [state, formAction, pending] = useActionState(createPortfolio, null)

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm">
                Title
                <input name="title" required maxLength={100} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Description
                <textarea name="description" rows={4} maxLength={500} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Theme
                <select name="theme_id" required defaultValue="" className={fieldClass}>
                    <option value="" disabled>Choose a theme</option>
                    {themes.map((theme) => (
                        <option key={theme.id} value={theme.id}>{theme.label}</option>
                    ))}
                </select>
            </label>

            {state?.error && <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">{state.error}</p>}

            <button type="submit" disabled={pending}
                    className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                {pending ? "Creating…" : "Create the portfolio"}
            </button>
        </form>
    )
}
