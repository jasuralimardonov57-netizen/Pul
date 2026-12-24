import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "crypto";
import { z } from "zod";

import { buildStartReply } from "@/lib/telegram-bot";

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
        // Lovable hosting derives the secret from the Telegram connection; other hosts (Railway) set it directly.
        const telegramApiKey = process.env["TELEGRAM_API_KEY"];
        const expectedSecret =
          process.env["TELEGRAM_WEBHOOK_SECRET"] ??
          (telegramApiKey ? deriveWebhookSecret(telegramApiKey) : undefined);
        if (!expectedSecret) {
          console.error("Telegram webhook: no webhook secret is configured");
          return new Response("Not configured", { status: 500 });
        }

        // Only Telegram knows the secret registered with setWebhook.
        const actualSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
        if (!safeEqual(actualSecret, expectedSecret)) {
          return new Response("Unauthorized", { status: 401 });
        }

        const parsed = updateSchema.safeParse(await request.json());
        const message = parsed.success ? parsed.data.message : undefined;
        // The Mini App button only works in private chats.
        if (!message || message.chat.type !== "private") {
          return Response.json({ ok: true, ignored: true });
        }

        const reply = buildStartReply({
          appUrl: process.env["MINI_APP_URL"] ?? new URL(request.url).origin,
          ...(message.from?.first_name ? { firstName: message.from.first_name } : {}),
          ...(message.from?.language_code ? { languageCode: message.from.language_code } : {}),
        });

        // Answer inside the webhook response itself: Telegram sends the message, so no bot token is needed here.
        return Response.json({ method: "sendMessage", chat_id: message.chat.id, ...reply });
      },
    },
  },
});
