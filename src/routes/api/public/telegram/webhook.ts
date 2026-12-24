import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { createAdminToken, isAdminUsername, safeEqual, webhookSecretFromEnv } from "@/lib/admin-token";
import { buildAdminDeniedReply, buildAdminReply, buildStartReply } from "@/lib/telegram-bot";

const updateSchema = z.object({
  update_id: z.number(),
  message: z
    .object({
      chat: z.object({ id: z.number(), type: z.string() }),
      from: z
        .object({
          first_name: z.string().optional(),
          language_code: z.string().optional(),
          username: z.string().optional(),
        })
        .optional(),
      text: z.string().optional(),
    })
    .optional(),
});

export const Route = createFileRoute("/api/public/telegram/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expectedSecret = webhookSecretFromEnv(process.env);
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

        const appUrl = process.env["MINI_APP_URL"] ?? new URL(request.url).origin;

        // The secret check above proves this update came from Telegram, so the username is genuine.
        if (/^\/admin(@\w+)?(\s|$)/.test(message.text ?? "")) {
          const adminReply = isAdminUsername(message.from?.username, process.env["ADMIN_TELEGRAM_USERNAMES"])
            ? buildAdminReply({ appUrl, token: createAdminToken(expectedSecret, Date.now()) })
            : buildAdminDeniedReply();
          return Response.json({ method: "sendMessage", chat_id: message.chat.id, ...adminReply });
        }

        const reply = buildStartReply({
          appUrl,
          ...(message.from?.first_name ? { firstName: message.from.first_name } : {}),
          ...(message.from?.language_code ? { languageCode: message.from.language_code } : {}),
        });

        // Answer inside the webhook response itself: Telegram sends the message, so no bot token is needed here.
        return Response.json({ method: "sendMessage", chat_id: message.chat.id, ...reply });
      },
    },
  },
});
