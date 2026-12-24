import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { DEFAULT_THEME, resolveTheme, type Theme } from "./theme";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return undefined;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/** The saved colours, or the built-in look when the database cannot be reached. */
export async function fetchTheme(): Promise<Theme> {
  const client = publicClient();
  if (!client) return DEFAULT_THEME;
  const { data, error } = await client.from("app_themes").select("colors").eq("id", "default").maybeSingle();
  if (error) {
    console.error("Theme read failed:", error.message);
    return DEFAULT_THEME;
  }
  return resolveTheme(data?.colors);
}

/** Saves the colours. The caller must already have verified the admin. */
export async function writeTheme(theme: Theme): Promise<boolean> {
  const client = publicClient();
  const writeKey = process.env["THEME_WRITE_KEY"];
  if (!client || !writeKey) {
    console.error("Theme save: backend address or THEME_WRITE_KEY is not configured");
    return false;
  }
  const { error } = await client.rpc("save_app_theme", { p_key: writeKey, p_colors: theme });
  if (error) {
    console.error("Theme save failed:", error.message);
    return false;
  }
  return true;
}
