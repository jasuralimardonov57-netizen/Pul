import { createHash, createHmac, timingSafeEqual } from "crypto";

const TOKEN_LIFETIME_MS = 12 * 60 * 60 * 1000;

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Lovable hosting derives the secret from the Telegram connection; other hosts (Railway) set it directly. */
export function webhookSecretFromEnv(env: Record<string, string | undefined>): string | undefined {
  const direct = env["TELEGRAM_WEBHOOK_SECRET"];
  if (direct) return direct;
  const telegramApiKey = env["TELEGRAM_API_KEY"];
  return telegramApiKey
    ? createHash("sha256").update(`telegram-webhook:${telegramApiKey}`).digest("base64url")
    : undefined;
}

function sign(secret: string, expiresAt: number): string {
  return createHmac("sha256", secret).update(`admin-theme:${expiresAt}`).digest("base64url");
}

/** A link token the bot hands to the admin; it stops working after 12 hours. */
export function createAdminToken(secret: string, now: number): string {
  const expiresAt = now + TOKEN_LIFETIME_MS;
  return `${expiresAt}.${sign(secret, expiresAt)}`;
}

export function verifyAdminToken(secret: string | undefined, token: string | undefined, now: number): boolean {
  if (!secret || !token) return false;
  const [expiresText, signature, ...rest] = token.split(".");
  if (!expiresText || !signature || rest.length > 0 || !/^\d{1,16}$/.test(expiresText)) return false;
  const expiresAt = Number(expiresText);
  return expiresAt > now && safeEqual(signature, sign(secret, expiresAt));
}

const normalise = (value: string) => value.trim().replace(/^@/, "").toLowerCase();

/** `allowed` is the comma-separated ADMIN_TELEGRAM_USERNAMES setting. */
export function isAdminUsername(username: string | undefined, allowed: string | undefined): boolean {
  if (!username || !allowed) return false;
  const wanted = normalise(username);
  return allowed.split(",").map(normalise).some((name) => name !== "" && name === wanted);
}
