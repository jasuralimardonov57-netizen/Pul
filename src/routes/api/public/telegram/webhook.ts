import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "crypto";
import { z } from "zod";

import { buildStartReply } from "@/lib/telegram-bot";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";

const updateSchema = z.object({
  update_id: z.number(),
  message: z
    .object({
      chat: z.object({ id: z.number(), type: z.string() }),
      from: z
        .object({ first_name: z.string().optional(), language_code: z.string().optional() })
        .optional(),
      text: z.string().optional(),
    })
    .optional(),
});

function deriveWebhookSecret(telegramApiKey: string): string {
  return createHash("sha256").update(`telegram-webhook:${telegramApiKey}`).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export const Route = createFileRoute("/api/public/telegram/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const lovableApiKey = process.env["LOVABLE_API_KEY"];
        const telegramApiKey = process.env["TELEGRAM_API_KEY"];
        if (!lovableApiKey || !telegramApiKey) {
          console.error("Telegram webhook: LOVABLE_API_KEY or TELEGRAM_API_KEY is not configured");
          return new Response("Not configured", { status: 500 });
        }

        // Only Telegram knows the secret registered with setWebhook.
        const actualSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
        if (!safeEqual(actualSecret, deriveWebhookSecret(telegramApiKey))) {
          return new Response("Unauthorized", { status: 401 });
        }

        const parsed = updateSchema.safeParse(await request.json());
        const message = parsed.success ? parsed.data.message : undefined;
        // The Mini App button only works in private chats.
        if (!message || message.chat.type !== "private") {
          return Response.json({ ok: true, ignored: true });
        }

        const reply = buildStartReply({
          appUrl: new URL(request.url).origin,
          ...(message.from?.first_name ? { firstName: message.from.first_name } : {}),
          ...(message.from?.language_code ? { languageCode: message.from.language_code } : {}),
        });

        const response = await fetch(`${GATEWAY_URL}/sendMessage`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableApiKey}`,
            "X-Connection-Api-Key": telegramApiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ chat_id: message.chat.id, ...reply }),
        });
        if (!response.ok) {
          // Answer 200 anyway so Telegram does not retry the same update forever.
          console.error(`Telegram sendMessage failed [${response.status}]: ${await response.text()}`);
        }

        return Response.json({ ok: true });
      },
    },
  },
});
