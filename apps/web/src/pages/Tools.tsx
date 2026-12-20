import { useEffect, useState } from "preact/hooks";

type T = (key: string) => string;
type ToolProps = { t: T; hi: boolean; onBack: () => void };
type LibraryItem = { id: string; name_en: string; name_hi: string; summary_en?: string; summary_hi?: string; prevention?: string; when_to_see_doctor?: string; source_name?: string; source_url?: string; reviewed_by?: string; is_sample: number };
type Facility = { id: string; name: string; type?: string; layer: string; lat: number; lon: number; phone?: string; source: string; last_verified?: string };

const wrap = "mx-auto max-w-xl space-y-4 p-4";
const card = "rounded-2xl border bg-white p-4 shadow-sm";

export function Library({ t, hi, onBack }: ToolProps) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => fetch(`/api/library?q=${encodeURIComponent(query)}`, { signal: controller.signal }).then((r) => r.json()).then((d) => { setItems(d.items ?? []); setUnavailable(Boolean(d.unavailable)); }).catch(() => setUnavailable(true)), 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  return <main class={wrap}><button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button><h1 class="text-2xl font-bold">📖 {t("nav.library")}</h1><input class="min-h-12 w-full rounded-xl border p-3" value={query} onInput={(e) => setQuery(e.currentTarget.value)} placeholder={t("library.search")} aria-label={t("library.search")} />{unavailable && <p role="status" class="rounded-xl bg-amber-100 p-3">{t("library.empty")}</p>}{items.length === 0 && !unavailable && <p class={card}>{t("library.empty")}</p>}{items.map((x) => <article class={card} key={x.id}><h2 class="text-xl font-bold">{hi ? x.name_hi : x.name_en}{Boolean(x.is_sample) && <span class="ml-2 rounded bg-amber-200 px-2 text-xs">SAMPLE</span>}</h2><p>{hi ? x.summary_hi : x.summary_en}</p>{x.prevention && <p class="mt-2">{x.prevention}</p>}{x.when_to_see_doctor && <p class="mt-2 font-semibold">{x.when_to_see_doctor}</p>}{x.source_url && <a class="underline" href={x.source_url} rel="noreferrer">{x.source_name || "Source"}</a>}</article>)}</main>;
}

export function Finder({ t, hi, onBack, loc }: ToolProps & { loc: { lat: number; lon: number } }) {
  const [items, setItems] = useState<Facility[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => { fetch(`/api/facilities?lat=${loc.lat}&lon=${loc.lon}`).then((r) => r.json()).then((d) => { setItems(d.items ?? []); setUnavailable(Boolean(d.unavailable)); }).catch(() => setUnavailable(true)); }, [loc.lat, loc.lon]);
  return <main class={wrap}><button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button><h1 class="text-2xl font-bold">🏥 {t("nav.map")}</h1><p class={card}>{t("finder.note")}</p>{unavailable && <p role="status">{t("finder.none")}</p>}{items.length === 0 && !unavailable && <p class={card}>{t("finder.none")}</p>}{items.map((f) => <article class={card} key={f.id}><h2 class="text-lg font-bold">{f.name}</h2><p>{f.type || f.layer} · {f.source}</p>{f.last_verified && <p>{t("finder.verified")}: {f.last_verified}</p>}<a class="mt-2 inline-flex min-h-12 items-center rounded-xl border px-4" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lon}`}>🧭 {t("finder.directions")}</a>{f.phone && <a class="ml-2 inline-flex min-h-12 items-center rounded-xl border px-4" href={`tel:${f.phone}`}>📞 {f.phone}</a>}</article>)}</main>;
}

export function SymptomNotes({ t, onBack }: ToolProps) {
  const [note, setNote] = useState(() => localStorage.getItem("ss.symptom-note") ?? "");
  return <main class={wrap}><button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button><h1 class="text-2xl font-bold">🗣️ {t("nav.chat")}</h1><p class={card}>{t("chat.safety")}</p><label class="block font-semibold">{t("chat.note")}<textarea class="mt-2 min-h-32 w-full rounded-xl border p-3" value={note} onInput={(e) => { setNote(e.currentTarget.value); localStorage.setItem("ss.symptom-note", e.currentTarget.value); }} /></label><div class="flex gap-2"><button class="min-h-12 rounded-xl bg-teal-700 px-4 font-semibold text-white" onClick={() => { localStorage.removeItem("ss.symptom-note"); setNote(""); }}>{t("chat.clear")}</button><a class="flex min-h-12 items-center rounded-xl bg-red-700 px-4 font-semibold text-white" href="tel:112">🚨 {t("common.emergency")}</a></div></main>;
}

export function Scanner({ t, onBack }: ToolProps) {
  const [selected, setSelected] = useState("");
  return <main class={wrap}><button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button><h1 class="text-2xl font-bold">💊 {t("nav.scan")}</h1><p class={card}>{t("scan.note")}</p><label class="inline-flex min-h-12 cursor-pointer items-center rounded-xl border px-4">📷 {t("scan.choose")}<input class="sr-only" type="file" accept="image/*" capture="environment" onChange={(e) => setSelected(e.currentTarget.files?.[0]?.name ?? "")} /></label>{selected && <p role="status">{selected} — {t("scan.unavailable")}</p>}</main>;
}
