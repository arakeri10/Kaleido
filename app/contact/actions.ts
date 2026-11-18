"use server"

import { supabase } from "@/lib/supabase"

// fields: what the user typed, given back to the form after an error
export type ContactState =
    | { error: string, fields: { name: string, email: string, message: string } }
    | { success: true }
    | null

// same limits as the check constraints of the contacts table
const MAX_NAME = 100
const MAX_EMAIL = 254
const MAX_MESSAGE = 2000
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// anyone can send a message, signed in or not: the cookie-less client (anon role) is enough.
// RLS allows inserts only: nobody can read the messages through the API.
export async function sendContactMessage(_state: ContactState, formData: FormData): Promise<ContactState> {
    const fields = {
        name: String(formData.get("name") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim(),
        message: String(formData.get("message") ?? "").trim(),
    }

    if (!fields.name || fields.name.length > MAX_NAME) {
        return { error: `Enter your name (${MAX_NAME} characters max).`, fields }
    }
    if (fields.email.length > MAX_EMAIL || !EMAIL_FORMAT.test(fields.email)) {
        return { error: "Enter a valid email address.", fields }
    }
    if (fields.message.length < 10 || fields.message.length > MAX_MESSAGE) {
        return { error: `Your message must be between 10 and ${MAX_MESSAGE} characters.`, fields }
    }

    // no .select() after the insert: there is no read policy on contacts
    const { error } = await supabase.from("contacts").insert(fields)
    if (error) return { error: "Your message could not be sent. Please try again in a moment.", fields }

    return { success: true }
}
