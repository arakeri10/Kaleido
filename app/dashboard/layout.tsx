import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// Signed-out visitors are sent to /login here, before the loading.tsx boundaries of the dashboard pages:
// once a loading skeleton has been streamed, a redirect can no longer send a real 307 status.
// Each page still checks the session itself: a layout is not rendered again on client-side navigation.
export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    if (!data) redirect("/login")

    return children
}
