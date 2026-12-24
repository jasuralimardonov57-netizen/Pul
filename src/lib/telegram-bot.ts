type StartReplyInput = {
  appUrl: string;
  firstName?: string;
  languageCode?: string;
};

const texts = {
  uz: {
    greeting: (name: string) =>
      `Assalomu alaykum${name ? `, ${name}` : ""}! TaxtaBot — hamkorlik taxtalarini boshqarish uchun Mini App.`,
    hint: "Boshlash uchun pastdagi tugmani bosing.",
    button: "TaxtaBot'ni ochish",
  },
  ru: {
    greeting: (name: string) =>
      `Здравствуйте${name ? `, ${name}` : ""}! TaxtaBot — Mini App для управления досками сотрудничества.`,
    hint: "Нажмите кнопку ниже, чтобы начать.",
    button: "Открыть TaxtaBot",
  },
};

/** The bot's answer to /start and any other private message: a greeting with a button that opens the Mini App. */
export function buildStartReply({ appUrl, firstName, languageCode }: StartReplyInput) {
  const t = languageCode?.startsWith("ru") ? texts.ru : texts.uz;
  return {
    text: `${t.greeting(firstName ?? "")}\n\n${t.hint}`,
    reply_markup: {
      inline_keyboard: [[{ text: t.button, web_app: { url: appUrl } }]],
    },
  };
}

/** The answer to /admin for the admin: a button that opens the colour settings with a 12-hour link. */
export function buildAdminReply({ appUrl, token }: { appUrl: string; token: string }) {
  const url = `${appUrl.replace(/\/$/, "")}/admin?t=${encodeURIComponent(token)}`;
  return {
    text: "Ranglar sozlamasi. Havola 12 soat ishlaydi, uni hech kimga yubormang.",
    reply_markup: {
      inline_keyboard: [[{ text: "Ranglarni sozlash", web_app: { url } }]],
    },
  };
}

/** The answer to /admin for everyone else. */
export function buildAdminDeniedReply() {
  return { text: "Bu buyruq faqat admin uchun." };
}
