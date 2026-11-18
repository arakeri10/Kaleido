"use client"

import { useActionState } from "react"
import { sendContactMessage } from "./actions"

const fieldClass = "rounded-lg border border-line bg-surface px-3 py-2 text-sm"

// posts to a Server Action (works without JavaScript too);
// client component only for the pending state and the messages
export default function ContactForm() {
    const [state, formAction, pending] = useActionState(sendContactMessage, null)

    if (state && "success" in state) {
        return (
            <p role="status" className="rounded-2xl border border-line bg-surface p-6 text-accent">
                Thank you! Your message has been sent.
            </p>
        )
    }

    // after an error, keep what the user typed
    const fields = state?.fields

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm">
                Name
                <input name="name" required maxLength={100} autoComplete="name"
                       defaultValue={fields?.name} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Email
                <input name="email" type="email" required maxLength={254} autoComplete="email"
                       defaultValue={fields?.email} className={fieldClass}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Message
                <textarea name="message" required minLength={10} maxLength={2000} rows={6}
                          defaultValue={fields?.message} className={fieldClass}/>
            </label>

            {state && "error" in state && (
                <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">{state.error}</p>
            )}

            <button type="submit" disabled={pending}
                    className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-page transition-opacity duration-200 hover:opacity-85 disabled:opacity-60 motion-reduce:transition-none">
                {pending ? "Sending…" : "Send the message"}
            </button>
        </form>
    )
}
