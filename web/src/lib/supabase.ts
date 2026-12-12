import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getConfig } from "@/server/config";

let cliente: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const cfg = getConfig();
  if (!cfg.supabaseListo) return null;
  if (cliente) return cliente;
  cliente = createClient(cfg.SUPABASE_URL!, cfg.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}
