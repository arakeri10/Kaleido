"use client"

import { useActionState, useState } from "react"
import type { FormState } from "./actions"

const outlineClass =
    "rounded-full border border-line bg-surface px-5 py-2.5 text-sm transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none"

// two steps: a first click asks for a confirmation in the page, the second one deletes
export default function DeleteButton({ action }: { action: (state: FormState) => Promise<FormState> }) {
    const [confirming, setConfirming] = useState(false)
    const [state, formAction, pending] = useActionState(action, null)

    if (!confirming) {
        return (
            <button type="button" onClick={() => setConfirming(true)} className={`self-start ${outlineClass}`}>
                Delete this portfolio
            </button>
        )
    }

    return (
        <form action={formAction} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
            <p className="text-sm">This portfolio will be deleted for good. Are you sure?</p>
            {state?.error && <p role="alert" className="text-sm text-muted">{state.error}</p>}
            <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={pending}
                        className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                    {pending ? "Deleting…" : "Yes, delete it"}
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={outlineClass}>Cancel</button>
            </div>
        </form>
    )
}
