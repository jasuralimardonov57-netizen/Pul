import { describe, expect, it } from "vitest";

import { createAdminToken, isAdminUsername, verifyAdminToken } from "@/lib/admin-token";
import { buildAdminReply } from "@/lib/telegram-bot";
import { BOARD_CAPTION_MAX, DEFAULT_THEME, cleanCaption, resolveTheme, themeCss } from "@/lib/theme";

const HOUR = 60 * 60 * 1000;

describe("admin colour settings", () => {
  it("only lets the configured Telegram admin in", () => {
    expect(isAdminUsername("UzLinux_Pro", "@uzlinux_pro")).toBe(true);
    expect(isAdminUsername("someone_else", "@uzlinux_pro")).toBe(false);
    expect(isAdminUsername(undefined, "@uzlinux_pro")).toBe(false);
    expect(isAdminUsername("uzlinux_pro", undefined)).toBe(false);
  });

  it("accepts the admin link for 12 hours and rejects it afterwards", () => {
    const token = createAdminToken("secret", 1_000);
    expect(verifyAdminToken("secret", token, 1_000 + 11 * HOUR)).toBe(true);
    expect(verifyAdminToken("secret", token, 1_000 + 13 * HOUR)).toBe(false);
  });

  it("rejects a forged or altered admin link", () => {
    const token = createAdminToken("secret", 1_000);
    const [, signature] = token.split(".");
    expect(verifyAdminToken("other-secret", token, 2_000)).toBe(false);
    expect(verifyAdminToken("secret", `${1_000 + 100 * HOUR}.${signature}`, 2_000)).toBe(false);
    expect(verifyAdminToken("secret", undefined, 2_000)).toBe(false);
    expect(verifyAdminToken(undefined, token, 2_000)).toBe(false);
  });

  it("puts the link token on the admin page address", () => {
    const reply = buildAdminReply({ appUrl: "https://example.test/", token: "12.ab" });
    expect(reply.reply_markup.inline_keyboard[0]?.[0]?.web_app.url).toBe("https://example.test/admin?t=12.ab");
  });

  it("keeps the built-in colour when a saved value is not a #RRGGBB colour", () => {
    const theme = resolveTheme({ accent: "#FF0000", bg: "red;} body{display:none", card: 5 });
    expect(theme.accent).toBe("#ff0000");
    expect(theme.bg).toBe(DEFAULT_THEME.bg);
    expect(theme.card).toBe(DEFAULT_THEME.card);
    expect(themeCss(theme)).toContain("--tb-lime:#ff0000");
  });

  it("trims the admin's board text and cuts it at 300 characters", () => {
    expect(BOARD_CAPTION_MAX).toBe(300);
    expect(cleanCaption("  Salom  ")).toBe("Salom");
    expect(cleanCaption("a".repeat(400))).toHaveLength(300);
    expect(cleanCaption(null)).toBe("");
  });
});
