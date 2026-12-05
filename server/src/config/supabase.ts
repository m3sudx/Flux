import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

// Base client (used in auth.middleware.ts to verify JWTs)
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

//  Per-request client (enforces your PostgreSQL RLS policies as the logged-in user)
export const createUserSupabaseClient = (accessToken: string) => {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

