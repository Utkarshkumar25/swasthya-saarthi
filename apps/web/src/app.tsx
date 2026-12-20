import { useEffect, useState } from "preact/hooks";
import helplines from "../../../data/helplines.json";
import { languages, makeT } from "./i18n";
import { getLoc, stateList, type Loc } from "./location";
import { Onboarding } from "./pages/Onboarding";
import { Alerts, useAlerts } from "./pages/Alerts";
import { Finder, Library, Scanner, SymptomNotes } from "./pages/Tools";

const LANG_KEY = "ss.lang";
const tiles = [
  { key: "nav.alerts", icon: "🌦️", view: "alerts" }, { key: "nav.chat", icon: "🗣️", view: "chat" }, { key: "nav.scan", icon: "💊", view: "scan" },
  { key: "nav.map", icon: "🏥", view: "map" }, { key: "nav.library", icon: "📖", view: "library" },
];

function LanguageChooser({ onPick }: { onPick: (c: string) => void }) {
  return (
    <main class="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <h1 class="text-2xl font-bold text-teal-800">स्वास्थ्य साथी · Swasthya Saathi</h1>
      <p class="text-lg">अपनी भाषा चुनें · Choose your language</p>
      {languages.map((l) => (
        <button key={l.code} onClick={() => onPick(l.code)} class="w-full max-w-sm rounded-2xl bg-teal-700 px-6 py-4 text-xl font-semibold text-white">
          {l.native}
        </button>
      ))}
    </main>
  );
}

export function App() {
  const [lang, setLang] = useState<string | null>(() => localStorage.getItem(LANG_KEY));
  const [sample, setSample] = useState(true);
  const [loc, setLoc] = useState<Loc | null>(getLoc);
  const [view, setView] = useState<"home" | "alerts" | "chat" | "scan" | "map" | "library">("home");
  const alerts = useAlerts(loc);

  useEffect(() => {
    document.documentElement.lang = lang ?? "hi";
    fetch("/api/meta").then((r) => r.json()).then((m) => setSample(Boolean(m.sample))).catch(() => {});
  }, [lang]);

  if (!lang) return <LanguageChooser onPick={(c) => { localStorage.setItem(LANG_KEY, c); setLang(c); }} />;
  const t = makeT(lang);
  const hi = lang === "hi";
  if (!loc) return <Onboarding t={t} hi={hi} onDone={setLoc} />;
  const speech = languages.find((l) => l.code === lang)?.speech ?? "en-IN";
  if (view === "alerts") return <Alerts t={t} lang={hi ? "hi" : "en"} speech={speech} data={alerts.data} state={alerts.state} onBack={() => setView("home")} />;
  if (view === "chat") return <SymptomNotes t={t} hi={hi} onBack={() => setView("home")} />;
  if (view === "scan") return <Scanner t={t} hi={hi} onBack={() => setView("home")} />;
  if (view === "map") return <Finder t={t} hi={hi} onBack={() => setView("home")} loc={loc} />;
  if (view === "library") return <Library t={t} hi={hi} onBack={() => setView("home")} />;
  const top = alerts.data?.alerts.find((a) => a.level === "orange" || a.level === "red");
  const stateName = stateList.find((x) => x.name_en === loc.state);

  async function deleteMyData() {
    if (!confirm(t("privacy.confirm"))) return;
    localStorage.clear();
    sessionStorage.clear();
    for (const k of await caches.keys()) await caches.delete(k);
    const dbs = (await indexedDB.databases?.()) ?? [];
    dbs.forEach((d) => d.name && indexedDB.deleteDatabase(d.name));
    alert(t("privacy.deleted"));
    location.reload();
  }

  return (
    <div class="mx-auto flex min-h-screen max-w-xl flex-col">
      {sample && <div role="alert" class="bg-amber-300 p-3 text-center font-semibold">{t("banner.sample")}</div>}
      <header class="p-4">
        <h1 class="text-3xl font-bold text-teal-800">{t("app.name")}</h1>
        <p class="text-lg text-slate-600">{t("app.tagline")}</p>
      </header>
      <main class="flex-1 space-y-3 px-4">
        <div class="rounded-2xl bg-white p-3 shadow">
          <p class="text-sm text-slate-500">{t("loc.area")}</p>
          <p class="text-lg font-semibold">📍 {[loc.district, hi ? stateName?.name_hi : loc.state].filter(Boolean).join(", ")}</p>
          {loc.approx && <p class="text-sm text-amber-700">{t("loc.approx")}</p>}
          <button onClick={() => { localStorage.removeItem("ss.loc"); setLoc(null); }} class="mt-1 rounded-xl border px-3 text-sm">{t("loc.change")}</button>
        </div>
        {top && (
          <button onClick={() => setView("alerts")} class={`w-full rounded-2xl border-2 p-4 text-left ${top.level === "red" ? "border-red-600 bg-red-100" : "border-orange-500 bg-orange-100"}`}>
            <b>⚠️ {t(`level.${top.level}`)}: </b>{top.diseases.map((d) => (hi ? d.name_hi : d.name_en)).join(", ")}
          </button>
        )}
        <a href="tel:112" class="flex items-center justify-center gap-2 rounded-2xl bg-red-600 p-4 text-xl font-bold text-white">🚨 {t("common.emergency")}</a>
        <div class="grid grid-cols-2 gap-3">
          {tiles.map((x) => (
            <button key={x.key} onClick={() => x.view && setView(x.view as typeof view)} class="tile flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl bg-white p-3 text-center shadow">
              <span class="text-4xl" aria-hidden="true">{x.icon}</span>
              <span class="font-semibold">{t(x.key)}</span>
            </button>
          ))}
        </div>
        <p class="text-center text-sm text-slate-600">{t("disclaimer")}</p>
      </main>
      <footer class="mt-6 border-t bg-white p-4">
        <h2 class="mb-2 font-bold">{t("helplines.title")}</h2>
        {helplines.last_verified === null && <p class="mb-2 text-sm text-amber-700">{t("helplines.unverified")}</p>}
        <ul class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {helplines.items.map((h) => (
            <li key={h.id}>
              <a href={`tel:${h.number.replace(/-/g, "")}`} class="flex items-center justify-between rounded-xl border p-3" aria-label={`${hi ? h.name_hi : h.name_en} ${h.number}`}>
                <span>{hi ? h.name_hi : h.name_en}</span><b class="text-teal-800">📞 {h.number}</b>
              </a>
            </li>
          ))}
        </ul>
        <div class="mt-4 flex flex-wrap gap-2">
          <button onClick={() => { localStorage.removeItem(LANG_KEY); setLang(null); }} class="rounded-xl border px-4">{t("lang.change")}</button>
          <button onClick={deleteMyData} class="rounded-xl border border-red-600 px-4 text-red-700">{t("privacy.delete")}</button>
        </div>
      </footer>
    </div>
  );
}
