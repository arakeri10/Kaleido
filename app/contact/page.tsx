// app/contact/page.tsx
// Static page (SSG): no data and no request-time API; only the form is a client component
import ContactForm from "./ContactForm"

export const metadata = { title: "Contact" }

export default function ContactPage() {
    return (
        <section className="mx-auto flex max-w-xl flex-col gap-6 pt-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
                <p className="text-muted">A question, a bug, an idea? Send us a message, no account needed.</p>
            </div>
            <ContactForm/>
        </section>
    )
}
