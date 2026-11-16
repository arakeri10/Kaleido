import { signInWithProvider } from "./actions"
import EmailForm from "./EmailForm"

export const metadata = { title: "Sign in" }

const buttonClass =
    "w-full rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold transition-colors duration-200 hover:border-accent hover:text-accent motion-reduce:transition-none"

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
    const { error } = await searchParams

    return (
        <section className="mx-auto flex max-w-sm flex-col gap-6 pt-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
                <p className="text-muted">Your profile is created the first time you sign in.</p>
            </div>

            {error && (
                <p role="alert" className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">
                    Sign-in failed or was cancelled. Please try again.
                </p>
            )}

            <EmailForm />
            <p className="flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>
            <form action={signInWithProvider} className="flex flex-col gap-3">
                <button name="provider" value="github" className={buttonClass}>Continue with GitHub</button>
                <button name="provider" value="discord" className={buttonClass}>Continue with Discord</button>
            </form>
        </section>
    )
}
