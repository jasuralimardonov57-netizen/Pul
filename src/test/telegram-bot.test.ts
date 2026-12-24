import { describe, expect, it } from "vitest";

import { buildStartReply } from "@/lib/telegram-bot";

describe("buildStartReply", () => {
  it("opens the Mini App at the given address", () => {
    const reply = buildStartReply({ appUrl: "https://example.test" });
    expect(reply.reply_markup.inline_keyboard[0]?.[0]?.web_app.url).toBe("https://example.test");
  });

  it("answers in Russian for Russian users and Uzbek otherwise", () => {
    expect(buildStartReply({ appUrl: "https://x.test", languageCode: "ru" }).text).toContain("Здравствуйте");
    expect(buildStartReply({ appUrl: "https://x.test", languageCode: "en", firstName: "Ali" }).text).toContain(
      "Assalomu alaykum, Ali",
    );
  });
});
