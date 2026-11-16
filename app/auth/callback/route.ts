import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GitHub / Discord send the user back here through Supabase with ?code=...
// Exchanging the code sets the session cookies.
export async function GET(request: NextRequest) {
    const { searchParams, origin: serverOrigin } = new URL(request.url)
    const code = searchParams.get("code")
    // Behind a reverse proxy (Caddy in docker-compose.yml), request.url holds the app's own address
    // (localhost:3000): the address the browser used comes in X-Forwarded-Host (with its port).
    const forwardedHost = request.headers.get("x-forwarded-host")
    const proto = request.headers.get("x-forwarded-proto") ?? "https"
    const origin = forwardedHost ? `${proto}://${forwardedHost}` : serverOrigin

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) return NextResponse.redirect(`${origin}/dashboard`)
    }
    // no code: the user cancelled on the provider's page, or the code was invalid
    return NextResponse.redirect(`${origin}/login?error=oauth`)
}
