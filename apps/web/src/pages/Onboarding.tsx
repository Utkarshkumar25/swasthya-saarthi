import { useEffect, useState } from "preact/hooks";
import { fromGps, fromManual, gps, loadDistricts, saveLoc, stateList, type District, type Loc } from "../location";

type T = (k: string) => string;
export function Onboarding({ t, hi, onDone }: { t: T; hi: boolean; onDone: (l: Loc) => void }) {
  const [mode, setMode] = useState<"consent" | "busy" | "manual">("consent");
  const [err, setErr] = useState(false);
  const [districts, setDistricts] = useState<District[]>([]);
  const [state, setState] = useState(""), [district, setDistrict] = useState(""), [pin, setPin] = useState("");
  useEffect(() => { loadDistricts().then(setDistricts); }, []);

  async function useGps() {
    setMode("busy");
    try { const l = await fromGps(await gps()); saveLoc(l); onDone(l); } catch { setErr(true); setMode("manual"); }
  }
  function save() { const l = fromManual(state, district, pin, districts); if (l) { saveLoc(l); onDone(l); } }
  const options = districts.filter((d) => d.state === state);
  const field = "w-full rounded-xl border p-3 text-lg";

  return (
    <main class="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <h1 class="text-2xl font-bold text-teal-800">{t("consent.title")}</h1>
      {mode !== "manual" && <>
        <p class="rounded-2xl bg-white p-4 text-lg shadow">{t("consent.body")}</p>
        <button disabled={mode === "busy"} onClick={useGps} class="rounded-2xl bg-teal-700 p-4 text-xl font-semibold text-white">📍 {mode === "busy" ? t("loc.detecting") : t("consent.allow")}</button>
        <button onClick={() => setMode("manual")} class="rounded-2xl border-2 border-teal-700 p-4 text-xl font-semibold text-teal-800">🗺️ {t("consent.manual")}</button>
      </>}
      {mode === "manual" && <>
        {err && <p role="alert" class="rounded-xl bg-amber-100 p-3">{t("loc.denied")}</p>}
        <label class="font-semibold">{t("loc.state")}
          <select class={field} value={state} onChange={(e) => { setState(e.currentTarget.value); setDistrict(""); }}>
            <option value="" />
            {stateList.map((s) => <option key={s.code} value={s.name_en}>{hi ? s.name_hi : s.name_en}</option>)}
          </select>
        </label>
        <label class="font-semibold">{t("loc.district")}
          {options.length ? (
            <select class={field} value={district} onChange={(e) => setDistrict(e.currentTarget.value)}><option value="" />{options.map((d) => <option key={d.district}>{d.district}</option>)}</select>
          ) : <input class={field} value={district} onInput={(e) => setDistrict(e.currentTarget.value)} />}
        </label>
        <label class="font-semibold">{t("loc.pin")}<input class={field} inputMode="numeric" maxLength={6} value={pin} onInput={(e) => setPin(e.currentTarget.value.replace(/\D/g, ""))} /></label>
        <button disabled={!state} onClick={save} class="rounded-2xl bg-teal-700 p-4 text-xl font-semibold text-white disabled:opacity-40">{t("loc.save")}</button>
      </>}
    </main>
  );
}
