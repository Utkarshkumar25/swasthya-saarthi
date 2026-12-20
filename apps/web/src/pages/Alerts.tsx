import { useEffect, useState } from "preact/hooks";
import { round2 } from "../../../../shared/geo";
import type { Alert } from "../../../../shared/weather";
import type { Loc } from "../location";

type T = (k: string) => string;
export interface AlertsResp { weather_available: boolean; alerts: Alert[]; stale: boolean; as_of: number | null; outbreak_data_old: boolean }
const CACHE = "ss.alerts";
const colour: Record<string, string> = { green: "bg-green-100 border-green-600", yellow: "bg-yellow-100 border-yellow-500", orange: "bg-orange-100 border-orange-500", red: "bg-red-100 border-red-600" };

export function useAlerts(loc: Loc | null) {
  const [data, setData] = useState<AlertsResp | null>(() => { try { return JSON.parse(localStorage.getItem(CACHE) ?? "null"); } catch { return null; } });
  const [state, setState] = useState<"loading" | "ok" | "offline">("loading");
  useEffect(() => {
    if (!loc) return;
    const q = new URLSearchParams({ lat: String(round2(loc.lat)), lon: String(round2(loc.lon)), ...(loc.district ? { district: loc.district } : {}) });
    fetch(`/api/alerts?${q}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((j: AlertsResp) => { setData(j); setState("ok"); localStorage.setItem(CACHE, JSON.stringify(j)); }).catch(() => setState("offline"));
  }, [loc?.lat, loc?.lon, loc?.district]);
  return { data, state };
}

export function Alerts({ t, lang, speech, data, state, onBack }: { t: T; lang: "hi" | "en"; speech: string; data: AlertsResp | null; state: string; onBack: () => void }) {
  const say = (a: Alert) => {
    const hi = lang === "hi";
    const text = [a.diseases.map((d) => (hi ? d.name_hi : d.name_en)).join(", "), hi ? a.why_hi : a.why_en, ...(hi ? a.precautions_hi : a.precautions_en)].join(". ");
    const u = new SpeechSynthesisUtterance(text); u.lang = speech; speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  return (
    <main class="mx-auto max-w-xl space-y-3 p-4">
      <button onClick={onBack} class="rounded-xl border px-4">← {t("common.back")}</button>
      <h1 class="text-2xl font-bold text-teal-800">🌦️ {t("alerts.title")}</h1>
      {state === "loading" && !data && <p>{t("alerts.loading")}</p>}
      {state === "offline" && <p role="status" class="rounded-xl bg-amber-100 p-3">{t("alerts.offline")}</p>}
      {data?.stale && <p role="status" class="rounded-xl bg-amber-100 p-3">{t("alerts.stale")}</p>}
      {data?.outbreak_data_old && <p class="rounded-xl bg-amber-100 p-3">{t("alerts.outbreakold")}</p>}
      {data && !data.weather_available && <p class="rounded-xl bg-white p-4">{t("alerts.noweather")}</p>}
      {data?.weather_available && data.alerts.length === 0 && <p class="rounded-2xl border-2 border-green-600 bg-green-100 p-4 text-lg">✅ {t("alerts.none")}</p>}
      {data?.alerts.map((a) => (
        <article key={a.rule_id} class={`space-y-2 rounded-2xl border-2 p-4 ${colour[a.level]}`}>
          <p class="font-bold uppercase">{t(`level.${a.level}`)}{a.raised && <span class="ml-2 font-normal normal-case">· {t("alerts.raised")}</span>}</p>
          <h2 class="text-xl font-bold">{a.diseases.map((d) => (lang === "hi" ? d.name_hi : d.name_en)).join(", ")}</h2>
          <p><b>{t("alerts.why")}: </b>{lang === "hi" ? a.why_hi : a.why_en}</p>
          <p class="font-bold">{t("alerts.precautions")}</p>
          <ul class="list-disc space-y-1 pl-6">{(lang === "hi" ? a.precautions_hi : a.precautions_en).map((p) => <li key={p}>{p}</li>)}</ul>
          {a.vulnerable.length > 0 && <p><b>{t("alerts.risk")}: </b>{a.vulnerable.map((v) => t(`vuln.${v}`)).join(", ")}</p>}
          {"speechSynthesis" in window && <button onClick={() => say(a)} class="rounded-xl bg-white px-4 font-semibold">🔊 {t("alerts.readaloud")}</button>}
        </article>
      ))}
      {data?.as_of && <p class="text-sm text-slate-600">{t("alerts.asof")}: {new Date(data.as_of).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN")}</p>}
    </main>
  );
}
