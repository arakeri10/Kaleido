import { createClient } from '@supabase/supabase-js'
import type { Database } from '../database.types'   // généré par `npx supabase gen types typescript --local`

// SUPABASE_URL / SUPABASE_ANON_KEY sont lues au démarrage du serveur (image Docker, voir docker-compose.yml),
// sinon on utilise les NEXT_PUBLIC_* (dev local avec .env.local, Vercel).
// Ce client n'est utilisé que dans des Server Components.
export const supabase = createClient<Database>(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)
