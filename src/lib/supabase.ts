import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// The single source of truth for "are we in cloud mode?".
// When both env vars are present we create a client; otherwise the app runs
// in local mode (localStorage + direct Anthropic call) with no behaviour change.
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export const isCloud = supabase !== null;
