/**
 * supabase.ts
 * ─────────────────────────────────────────────────────────────
 * Supabase client factory.
 *
 * Two clients:
 *   - getSupabaseServer()  — uses SERVICE_ROLE key (server-only, full access)
 *   - getSupabaseBrowser() — uses ANON key (safe to expose to client)
 *
 * Environment variables required in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';

// ── Singleton cache (one client per process) ──────────────────────────────────
let _serverClient: SupabaseClient<Database> | null = null;
let _browserClient: SupabaseClient<Database> | null = null;

/**
 * Server-side Supabase client.
 * Uses the SERVICE_ROLE key — bypasses Row Level Security.
 * NEVER import this in client components.
 */
export function getSupabaseServer(): SupabaseClient<Database> {
  if (_serverClient) return _serverClient;

  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key  = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      '[supabase] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
      'Add them to .env.local'
    );
  }

  _serverClient = createClient<Database>(url, key, {
    auth: { persistSession: false },
  });

  return _serverClient;
}

/**
 * Browser-safe Supabase client.
 * Uses the ANON key — respects Row Level Security.
 * Safe to use in client components.
 */
export function getSupabaseBrowser(): SupabaseClient<Database> {
  if (_browserClient) return _browserClient;

  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      '[supabase] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  }

  _browserClient = createClient<Database>(url, key);
  return _browserClient;
}
