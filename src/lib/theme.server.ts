import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { DEFAULT_SETTINGS, cleanCaption, resolveTheme, type AppSettings } from "./theme";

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

/** The saved settings, or the built-in look when the database cannot be reached. */
export async function fetchSettings(): Promise<AppSettings> {
  const client = publicClient();
  if (!client) return DEFAULT_SETTINGS;
  const { data, error } = await client.from("app_themes").select("colors, board_caption").eq("id", "default").maybeSingle();
  if (error) {
    console.error("Settings read failed:", error.message);
    return DEFAULT_SETTINGS;
  }
  return { theme: resolveTheme(data?.colors), boardCaption: cleanCaption(data?.board_caption) };
}

/** Saves the colours and the board caption. The caller must already have verified the admin. */
export async function writeSettings(settings: AppSettings): Promise<boolean> {
  const client = publicClient();
  const writeKey = process.env["THEME_WRITE_KEY"];
  if (!client || !writeKey) {
    console.error("Settings save: backend address or THEME_WRITE_KEY is not configured");
    return false;
  }
  const colours = await client.rpc("save_app_theme", { p_key: writeKey, p_colors: settings.theme });
  if (colours.error) {
    console.error("Theme save failed:", colours.error.message);
    return false;
  }
  const caption = await client.rpc("save_board_caption", { p_key: writeKey, p_caption: settings.boardCaption });
  if (caption.error) {
    console.error("Caption save failed:", caption.error.message);
    return false;
  }
  return true;
}
