// Supabase's "Connect" panel gives either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (new)
// or NEXT_PUBLIC_SUPABASE_ANON_KEY (older). Either works here.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;
