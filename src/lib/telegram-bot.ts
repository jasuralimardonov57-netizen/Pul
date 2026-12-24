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
