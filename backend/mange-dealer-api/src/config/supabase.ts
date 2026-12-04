import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { ApiError } from "../utils/apiError";

dotenv.config();

let cachedClient: SupabaseClient | null = null;
let missingConfigWarned = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SECRET_KEY?.trim(),
  );
}

function warnIfUnconfigured(): void {
  if (!isSupabaseConfigured() && !missingConfigWarned) {
    missingConfigWarned = true;
    console.warn(
      "[supabase] SUPABASE_URL and/or SUPABASE_SECRET_KEY are not configured. Database and storage endpoints will return 503 until configured, while /api/health remains available.",
    );
  }
}

warnIfUnconfigured();

export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!supabaseUrl || !supabaseSecretKey) {
    warnIfUnconfigured();
    throw new ApiError(
      503,
      "Database service is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.",
    );
  }

  cachedClient = createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return cachedClient;
}

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getSupabaseClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
