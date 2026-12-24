import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";

type Locale = "uz" | "ru";
type NoteKind = "builder" | "creator" | "receiver";

const labels = {
  uz: {
    builder: "Quruvchi",
    creator: "Yaratuvchi",
    receiver: "Qabul qiluvchi",
    you: "Siz",
    zoomIn: "Kattalashtirish",
    zoomOut: "Kichraytirish",
    caption: "Bu taxta joylar qanday to‘lishini ko‘rsatadi.",
  },
  ru: {
    builder: "Строитель",
    creator: "Создатель",
    receiver: "Получатель",
    you: "Вы",
    zoomIn: "Увеличить",
    zoomOut: "Уменьшить",
    caption: "Эта доска показывает, как заполняются места.",
  },
} as const;

// Role names as the board list stores them, matched to the note kind they sit on.
const roleKinds: Record<string, NoteKind> = {
  Quruvchi: "builder",
  Yaratuvchi: "creator",
  "Qabul qiluvchi": "receiver",
};

const receiverName = "Malika";
const creatorNames = ["Xusan", "Eldor"];
const builderNames = ["Zarina", "Sveta", "Daler", "Feruza"];

type NoteProps = { kind: NoteKind; number?: number; name: string; you?: string; role?: string };

function Note({ kind, number, name, you, role }: NoteProps) {
  return (
    <div className={`tb-note tb-note-${kind} ${you ? "tb-note-you" : ""}`}>
      {role ? <span className="tb-note-role">{role}</span> : <span className="tb-note-number">{number}</span>}
      <span className="tb-note-name">{you ?? name}</span>
    </div>
  );
}

type GroupProps = { area: string; label: string; kind: NoteKind; names: string[]; start: number; youIndex: number; you: string };

function Group({ area, label, kind, names, start, youIndex, you }: GroupProps) {
  return (
    <div className="tb-chalk-group" style={{ gridArea: area }}>
      <span className="tb-chalk-label">{label}</span>
      <div className="tb-chalk-notes">
        {names.map((name, index) => {
          const number = start + index;
          return <Note key={number} kind={kind} number={number} name={name} {...(number === youIndex ? { you } : {})} />;
        })}
      </div>
    </div>
  );
}

/** A board drawn as a chalkboard: 4 builders, 2 creators and 1 receiver. `caption` is the admin's own text for the green box. */
export function ChalkBoard({ title, viewerRole, locale, caption }: { title: string; viewerRole: string; locale: Locale; caption?: string }) {
  const [zoomed, setZoomed] = useState(false);
  const t = labels[locale];
  const youKind = roleKinds[viewerRole];
  // The viewer sits on the first note of their role.
  const youAt = (kind: NoteKind) => (youKind === kind ? 1 : 0);

  return (
    <>
      <div className="tb-chalk-scroll">
        <div className={`tb-chalk ${zoomed ? "tb-chalk-zoomed" : ""}`} data-testid="chalk-board">
          <div className="tb-chalk-frame">
            <div className="tb-chalk-surface">
              <div className="tb-chalk-title">{title}</div>
              <Group area="bl" label={t.builder} kind="builder" names={builderNames.slice(0, 2)} start={1} youIndex={youAt("builder")} you={t.you} />
              <Group area="cl" label={t.creator} kind="creator" names={creatorNames.slice(0, 1)} start={1} youIndex={youAt("creator")} you={t.you} />
              <div className="tb-chalk-group" style={{ gridArea: "r" }}>
                <Note kind="receiver" role={t.receiver} name={receiverName} {...(youKind === "receiver" ? { you: t.you } : {})} />
              </div>
              <Group area="cr" label={t.creator} kind="creator" names={creatorNames.slice(1)} start={2} youIndex={0} you={t.you} />
              <Group area="br" label={t.builder} kind="builder" names={builderNames.slice(2)} start={3} youIndex={0} you={t.you} />
              <p className="tb-chalk-caption">{caption || t.caption}</p>
              <i className="tb-chalk-eraser" />
              <i className="tb-chalk-stick" />
            </div>
          </div>
        </div>
      </div>
      <div className="tb-chalk-tools">
        <div className="tb-chalk-legend">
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
