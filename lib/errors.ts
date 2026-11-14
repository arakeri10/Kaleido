import type { PostgrestError } from "@supabase/supabase-js"

// Postgres "invalid input syntax" (22P02): an id that is not a uuid, e.g. /portfolios/abc.
// That is a page that does not exist (404), not a server failure.
export function isMalformedId(error: PostgrestError | null) {
    return error?.code === "22P02"
}

// Thrown to the nearest error.tsx, which offers to try again.
// The Supabase error is kept as the cause for the server logs; in production,
// Next only sends a generic message and a digest to the browser.
export function loadError(what: string, cause: PostgrestError) {
    return new Error(`Could not load ${what}`, { cause })
}
