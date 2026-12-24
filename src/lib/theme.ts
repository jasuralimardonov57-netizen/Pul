export type ThemeGroup = "app" | "board";

export const THEME_FIELDS = [
  { key: "bg", cssVar: "--tb-bg", label: "Fon", group: "app" },
  { key: "card", cssVar: "--tb-card", label: "Kartochka", group: "app" },
  { key: "text", cssVar: "--tb-text", label: "Asosiy matn", group: "app" },
  { key: "muted", cssVar: "--tb-muted", label: "Ikkinchi darajali matn", group: "app" },
  { key: "accent", cssVar: "--tb-lime", label: "Asosiy rang (tugmalar)", group: "app" },
  { key: "onAccent", cssVar: "--tb-on-lime", label: "Tugma ustidagi matn", group: "app" },
  { key: "amber", cssVar: "--tb-amber", label: "Ogohlantirish rangi", group: "app" },
  { key: "blue", cssVar: "--tb-blue", label: "Qo'shimcha rang", group: "app" },
  { key: "board", cssVar: "--tb-board", label: "Doska", group: "board" },
  { key: "boardFrame", cssVar: "--tb-board-frame", label: "Doska ramkasi", group: "board" },
  { key: "chalk", cssVar: "--tb-chalk", label: "Bo'r yozuvi", group: "board" },
  { key: "banner", cssVar: "--tb-banner", label: "Sarlavha lentasi", group: "board" },
  { key: "noteBuilder", cssVar: "--tb-note-builder", label: "Quruvchi qog'ozi", group: "board" },
  { key: "noteCreator", cssVar: "--tb-note-creator", label: "Yaratuvchi qog'ozi", group: "board" },
  { key: "noteReceiver", cssVar: "--tb-note-receiver", label: "Qabul qiluvchi qog'ozi", group: "board" },
  { key: "noteText", cssVar: "--tb-note-text", label: "Qog'oz ustidagi yozuv", group: "board" },
] as const satisfies readonly { key: string; cssVar: string; label: string; group: ThemeGroup }[];

export type ThemeKey = (typeof THEME_FIELDS)[number]["key"];
export type Theme = Record<ThemeKey, string>;

export const DEFAULT_THEME: Theme = {
  bg: "#08111b",
  card: "#122437",
  text: "#f3f7f8",
  muted: "#8da4b5",
  accent: "#b9f45b",
  onAccent: "#122017",
  amber: "#ffc96a",
  blue: "#70b9ff",
  board: "#24503d",
  boardFrame: "#c9a36b",
  chalk: "#f4f1e6",
  banner: "#4ccf3a",
  noteBuilder: "#7ed957",
  noteCreator: "#ffc531",
  noteReceiver: "#ff5b5b",
  noteText: "#1c2430",
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

/** Stored colours over the defaults; anything that is not a #RRGGBB colour is ignored. */
export function resolveTheme(raw: unknown): Theme {
  const theme = { ...DEFAULT_THEME };
  if (raw && typeof raw === "object") {
    for (const field of THEME_FIELDS) {
      const value: unknown = Reflect.get(raw, field.key);
      if (isHexColor(value)) theme[field.key] = value.toLowerCase();
    }
  }
  return theme;
}

/** The stylesheet rule that applies a theme to the whole Mini App. */
export function themeCss(theme: Theme): string {
  return `:root{${THEME_FIELDS.map((field) => `${field.cssVar}:${theme[field.key]}`).join(";")}}`;
}

export const BOARD_CAPTION_MAX = 300;

/** Everything the admin can change: the colours and the text in the board's green box. */
export type AppSettings = { theme: Theme; boardCaption: string };

export const DEFAULT_SETTINGS: AppSettings = { theme: DEFAULT_THEME, boardCaption: "" };

/** The admin's caption, trimmed and cut to the allowed length. */
export function cleanCaption(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().slice(0, BOARD_CAPTION_MAX) : "";
}
