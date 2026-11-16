import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GitHub / Discord send the user back here through Supabase with ?code=...
// Exchanging the code sets the session cookies.
export async function GET(request: NextRequest) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get("code")

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) return NextResponse.redirect(`${origin}/dashboard`)
    }
    // no code: the user cancelled on the provider's page, or the code was invalid
    return NextResponse.redirect(`${origin}/login?error=oauth`)
}
