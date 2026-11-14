"use client"

import { useActionState } from "react"
import type { FormState } from "./actions"

const fieldClass = "rounded-lg border border-line bg-surface px-3 py-2 text-sm"

type Props = {
    themes: { id: string; label: string }[]
    action: (state: FormState, formData: FormData) => Promise<FormState>
    submitLabel: string
    portfolio?: { title: string; description: string | null; theme_id: string; github_repo: string | null }
}

// shared by the create and edit pages; works without JavaScript too: the form posts to the Server Action
export default function PortfolioForm({ themes, action, submitLabel, portfolio }: Props) {
    const [state, formAction, pending] = useActionState(action, null)

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm">
                Title
                <input name="title" required maxLength={100} defaultValue={portfolio?.title} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Description
                <textarea name="description" rows={4} maxLength={500} defaultValue={portfolio?.description ?? ""} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Theme
                <select name="theme_id" required defaultValue={portfolio?.theme_id ?? ""} className={fieldClass}>
                    <option value="" disabled>Choose a theme</option>
                    {themes.map((theme) => (
                        <option key={theme.id} value={theme.id}>{theme.label}</option>
                    ))}
                </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                GitHub repository <span className="text-muted">(optional)</span>
                <input name="github_repo" maxLength={200} defaultValue={portfolio?.github_repo ?? ""}
                       placeholder="owner/repository or https://github.com/owner/repository"
                       aria-describedby="github-repo-hint" className={fieldClass}/>
                <span id="github-repo-hint" className="text-xs text-muted">
                    A public repository: yours, a teammate&apos;s or an organization&apos;s.
                </span>
            </label>

            {state?.error && <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">{state.error}</p>}

            <button type="submit" disabled={pending}
                    className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                {pending ? "Saving…" : submitLabel}
            </button>
        </form>
    )
}
