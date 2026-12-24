import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ChalkBoard } from "@/components/ChalkBoard";
import { BOARD_CAPTION_MAX, DEFAULT_THEME, THEME_FIELDS, cleanCaption, isHexColor, themeCss, type AppSettings, type Theme, type ThemeGroup, type ThemeKey } from "@/lib/theme";
import { saveSettings } from "@/lib/theme.functions";

const groups: { id: ThemeGroup; title: string }[] = [
  { id: "app", title: "Ilova ranglari" },
  { id: "board", title: "Doska ranglari" },
];

function sameTheme(a: Theme, b: Theme) {
  return THEME_FIELDS.every((field) => a[field.key] === b[field.key]);
}

export function ThemeEditor({ initial, token }: { initial: AppSettings; token: string }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveSettings);
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial.theme);
  const [caption, setCaption] = useState(initial.boardCaption);
  // What is typed in the hex boxes; only complete #RRGGBB values reach the draft.
  const [typed, setTyped] = useState<Partial<Record<ThemeKey, string>>>({});

  const mutation = useMutation({
    mutationFn: (settings: AppSettings) => save({ data: { token, colors: settings.theme, boardCaption: settings.boardCaption } }),
    onSuccess: async (result, settings) => {
      if (!result.ok) {
        toast.error(result.reason === "forbidden" ? "Havola eskirgan. Botga /admin yozib, yangisini oling." : "Saqlab bo‘lmadi. Birozdan keyin urinib ko‘ring.");
        return;
      }
      setSaved(settings);
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Saqlandi");
    },
    onError: () => toast.error("Saqlab bo‘lmadi. Birozdan keyin urinib ko‘ring."),
  });

  const setColor = (key: ThemeKey, value: string) => {
    setTyped((current) => ({ ...current, [key]: value }));
    if (isHexColor(value)) setDraft((current) => ({ ...current, [key]: value.toLowerCase() }));
  };

  const reset = () => {
    setDraft(DEFAULT_THEME);
    setTyped({});
  };

  const unchanged = sameTheme(draft, saved.theme) && cleanCaption(caption) === saved.boardCaption;

  return (
    <div className="tb-app-shell">
      <style>{themeCss(draft)}</style>
      <main className="tb-admin">
        <p className="tb-eyebrow">TaxtaBot · Admin</p>
        <h1>Admin sozlamalari</h1>
        <p className="tb-admin-lead">Rang yoki yozuvni o‘zgartirsangiz, pastdagi namuna darhol yangilanadi. Hamma foydalanuvchilar uchun kuchga kirishi uchun «Saqlash»ni bosing.</p>

        <section className="tb-admin-group">
          <h2>Doskadagi yashil yozuv</h2>
          <textarea className="tb-admin-caption" aria-label="Doskadagi yashil yozuv" value={caption} maxLength={BOARD_CAPTION_MAX} placeholder="Doskaning pastidagi yashil to‘rtburchakda chiqadigan matn" onChange={(event) => setCaption(event.target.value)} />
          <p className="tb-admin-count">{caption.length}/{BOARD_CAPTION_MAX}</p>
        </section>

        {groups.map((group) => (
          <section className="tb-admin-group" key={group.id}>
            <h2>{group.title}</h2>
            <div className="tb-admin-list">
              {THEME_FIELDS.filter((field) => field.group === group.id).map((field) => {
                const text = typed[field.key] ?? draft[field.key];
                return (
                  <label className="tb-admin-row" key={field.key}>
                    <span>{field.label}</span>
                    <input type="color" aria-label={field.label} value={draft[field.key]} onChange={(event) => setColor(field.key, event.target.value)} />
                    <input type="text" aria-label={`${field.label} kodi`} value={text} maxLength={7} spellCheck={false} aria-invalid={!isHexColor(text)} onChange={(event) => setColor(field.key, event.target.value.trim())} />
                  </label>
                );
              })}
            </div>
          </section>
        ))}

        <section className="tb-admin-preview">
          <p className="tb-eyebrow">Namuna</p>
          <ChalkBoard title="Boshlang‘ich taxta" viewerRole="Yaratuvchi" locale="uz" caption={cleanCaption(caption)} />
          <div className="tb-admin-sample">
            <button type="button" className="tb-primary-button">Tugma</button>
            <span className="tb-status-pill tb-status-open">Ochiq</span>
            <span className="tb-status-pill tb-status-review">Ko‘rib chiqilmoqda</span>
            <p>Ikkinchi darajali matn shunday ko‘rinadi.</p>
          </div>
          <p className="tb-admin-lead"><Link to="/" className="tb-text-button">Mini appni ochish</Link></p>
        </section>
      </main>

      <div className="tb-admin-bar">
        <button type="button" className="tb-secondary-button" onClick={reset} disabled={sameTheme(draft, DEFAULT_THEME)}><RotateCcw size={16} /> Asl ranglar</button>
        <button type="button" className="tb-primary-button" onClick={() => mutation.mutate({ theme: draft, boardCaption: cleanCaption(caption) })} disabled={mutation.isPending || unchanged}><Check size={17} /> {mutation.isPending ? "Saqlanmoqda…" : "Saqlash"}</button>
      </div>
    </div>
  );
}
