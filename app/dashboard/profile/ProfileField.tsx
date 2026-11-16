"use client"

import { useActionState } from "react"
import type { ProfileFormState } from "./actions"

const fieldClass = "min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm disabled:opacity-60"

type Props = {
    action: (state: ProfileFormState, formData: FormData) => Promise<ProfileFormState>
    name: string
    label: string
    submitLabel: string
    defaultValue?: string
    placeholder?: string
    hint?: string
    disabled?: boolean
}

// a one-field form posting to a Server Action (works without JavaScript too);
// client component only for the pending state and the messages
export default function ProfileField({ action, name, label, submitLabel, defaultValue = "", placeholder, hint, disabled }: Props) {
    const [state, formAction, pending] = useActionState(action, null)
    const hintId = `${name}-hint`

    return (
        <form action={formAction} className="flex flex-col gap-2">
            <label htmlFor={name} className="text-sm">{label}</label>
            <div className="flex flex-wrap gap-2">
                <input id={name} name={name} maxLength={200} placeholder={placeholder} disabled={disabled}
                       // after an error, keep what the user typed
                       defaultValue={state && "error" in state ? state.value ?? defaultValue : defaultValue}
                       aria-describedby={hint ? hintId : undefined} className={fieldClass}/>
                <button type="submit" disabled={pending || disabled}
                        className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                    {pending ? "Checking on GitHub…" : submitLabel}
                </button>
            </div>
            {hint && <p id={hintId} className="text-xs text-muted">{hint}</p>}

            {state && "error" in state && (
                <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">{state.error}</p>
            )}
            {state && "success" in state && (
                <p role="status" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-accent">{state.success}</p>
            )}
        </form>
    )
}
