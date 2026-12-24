import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";

type Locale = "uz" | "ru";
type NoteKind = "giver" | "builder" | "creator" | "receiver";

const labels = {
  uz: {
    giver: "Beruvchi",
    builder: "Quruvchi",
    creator: "Yaratuvchi",
    receiver: "Qabul qiluvchi",
    you: "Siz",
    zoomIn: "Kattalashtirish",
    zoomOut: "Kichraytirish",
    caption: "Bu taxta ko‘rgazmali namuna: joylar qanday to‘lishini ko‘rsatadi. Pul yig‘ilmaydi va to‘lanmaydi.",
  },
  ru: {
    giver: "Дающий",
    builder: "Строитель",
    creator: "Создатель",
    receiver: "Получатель",
    you: "Вы",
    zoomIn: "Увеличить",
    zoomOut: "Уменьшить",
    caption: "Эта доска — наглядный пример: показывает, как заполняются места. Деньги не собираются и не выплачиваются.",
  },
} as const;

// Role names as the board list stores them, matched to the note kind they sit on.
const roleKinds: Record<string, NoteKind> = {
  Beruvchi: "giver",
  Quruvchi: "builder",
  Yaratuvchi: "creator",
  "Qabul qiluvchi": "receiver",
};

const receiverName = "Malika";
const creatorNames = ["Xusan", "Eldor"];
const builderNames = ["Zarina", "Sveta", "Daler", "Feruza"];
const giverNames = ["Aziza", "Bobur", "Kamola", "Sardor", "Nilufar", "Jasur", "Madina", "Otabek"];

type NoteProps = { kind: NoteKind; number?: number; name?: string; you?: string; role?: string };

function Note({ kind, number, name, you, role }: NoteProps) {
  const shown = you ?? name;
  return (
    <div className={`tb-note tb-note-${kind} ${shown ? "" : "tb-note-empty"} ${you ? "tb-note-you" : ""}`}>
      {role ? <span className="tb-note-role">{role}</span> : <span className="tb-note-number">{number}</span>}
      <span className="tb-note-name">{shown ?? "·"}</span>
    </div>
  );
}

type GroupProps = { area: string; label: string; kind: NoteKind; names: (string | undefined)[]; start: number; youIndex: number; you: string; givers?: boolean };

function Group({ area, label, kind, names, start, youIndex, you, givers = false }: GroupProps) {
  return (
    <div className={`tb-chalk-group ${givers ? "tb-chalk-givers" : ""}`} style={{ gridArea: area }}>
      <span className="tb-chalk-label">{label}</span>
      <div className="tb-chalk-notes">
        {names.map((name, index) => {
          const number = start + index;
          return <Note key={number} kind={kind} number={number} {...(name ? { name } : {})} {...(number === youIndex ? { you } : {})} />;
        })}
      </div>
    </div>
  );
}

/** A board drawn as a chalkboard: 8 givers, 4 builders, 2 creators and 1 receiver. */
export function ChalkBoard({ title, filledGivers, viewerRole, locale }: { title: string; filledGivers: number; viewerRole: string; locale: Locale }) {
  const [zoomed, setZoomed] = useState(false);
  const t = labels[locale];
  const youKind = roleKinds[viewerRole];
  const givers = giverNames.map((name, index) => (index < filledGivers ? name : undefined));
  // The viewer sits on the first note of their role.
  const youAt = (kind: NoteKind) => (youKind === kind ? 1 : 0);

  return (
    <>
      <div className="tb-chalk-scroll">
        <div className={`tb-chalk ${zoomed ? "tb-chalk-zoomed" : ""}`} data-testid="chalk-board">
          <div className="tb-chalk-frame">
            <div className="tb-chalk-surface">
              <svg className="tb-chalk-arrows" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
                <path d="M14 7 C 21 9, 27 13, 30 21 M30 21 l-3.2 -1.4 M30 21 l.4 -3.4" />
                <path d="M86 7 C 79 9, 73 13, 70 21 M70 21 l3.2 -1.4 M70 21 l-.4 -3.4" />
              </svg>
              <div className="tb-chalk-title">{title}</div>
              <Group area="gl" label={t.giver} kind="giver" names={givers.slice(0, 4)} start={1} youIndex={youAt("giver")} you={t.you} givers />
              <Group area="bl" label={t.builder} kind="builder" names={builderNames.slice(0, 2)} start={1} youIndex={youAt("builder")} you={t.you} />
              <Group area="cl" label={t.creator} kind="creator" names={creatorNames.slice(0, 1)} start={1} youIndex={youAt("creator")} you={t.you} />
              <div className="tb-chalk-group" style={{ gridArea: "r" }}>
                <Note kind="receiver" role={t.receiver} name={receiverName} {...(youKind === "receiver" ? { you: t.you } : {})} />
              </div>
              <Group area="cr" label={t.creator} kind="creator" names={creatorNames.slice(1)} start={2} youIndex={0} you={t.you} />
              <Group area="br" label={t.builder} kind="builder" names={builderNames.slice(2)} start={3} youIndex={0} you={t.you} />
              <Group area="gr" label={t.giver} kind="giver" names={givers.slice(4)} start={5} youIndex={0} you={t.you} givers />
              <p className="tb-chalk-caption">{t.caption}</p>
              <i className="tb-chalk-eraser" />
              <i className="tb-chalk-stick" />
            </div>
          </div>
        </div>
      </div>
      <div className="tb-chalk-tools">
        <div className="tb-chalk-legend">
          <span><i style={{ background: "var(--tb-note-giver)" }} />{t.giver} · 8</span>
          <span><i style={{ background: "var(--tb-note-builder)" }} />{t.builder} · 4</span>
          <span><i style={{ background: "var(--tb-note-creator)" }} />{t.creator} · 2</span>
          <span><i style={{ background: "var(--tb-note-receiver)" }} />{t.receiver} · 1</span>
        </div>
        <button type="button" className="tb-chalk-zoom" onClick={() => setZoomed((current) => !current)}>
          {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />} {zoomed ? t.zoomOut : t.zoomIn}
        </button>
      </div>
    </>
  );
}
