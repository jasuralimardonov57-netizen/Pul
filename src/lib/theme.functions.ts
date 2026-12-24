import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { verifyAdminToken, webhookSecretFromEnv } from "./admin-token";
import { BOARD_CAPTION_MAX, cleanCaption, isHexColor, resolveTheme } from "./theme";
import { fetchSettings, writeSettings } from "./theme.server";

const tokenInput = z.object({ token: z.string().max(200).optional() });
const saveInput = z.object({
  token: z.string().max(200),
  colors: z.record(z.string().max(40), z.string().refine(isHexColor)),
  boardCaption: z.string().max(BOARD_CAPTION_MAX),
});

export const getSettings = createServerFn({ method: "GET" }).handler(async () => fetchSettings());

export const checkAdminAccess = createServerFn({ method: "GET" })
  .inputValidator((data) => tokenInput.parse(data))
  .handler(async ({ data }) => ({
    allowed: verifyAdminToken(webhookSecretFromEnv(process.env), data.token, Date.now()),
  }));

export const saveSettings = createServerFn({ method: "POST" })
  .inputValidator((data) => saveInput.parse(data))
  .handler(async ({ data }) => {
    // Only a link the bot issued to the admin may change the settings.
    if (!verifyAdminToken(webhookSecretFromEnv(process.env), data.token, Date.now())) {
      return { ok: false, reason: "forbidden" } as const;
    }
    const saved = await writeSettings({ theme: resolveTheme(data.colors), boardCaption: cleanCaption(data.boardCaption) });
    return saved ? ({ ok: true } as const) : ({ ok: false, reason: "failed" } as const);
  });
