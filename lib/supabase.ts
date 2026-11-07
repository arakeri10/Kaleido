import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'   // généré par `npx supabase gen types typescript --local`

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)
