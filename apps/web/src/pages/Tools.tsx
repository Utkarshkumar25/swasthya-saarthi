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

export function Finder({ t, hi, onBack, loc }: ToolProps & { loc: { lat: number; lon: number; district: string | null; state: string } }) {
  const [items, setItems] = useState<Facility[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => { fetch(`/api/facilities?lat=${loc.lat}&lon=${loc.lon}`).then((r) => r.json()).then((d) => { setItems(d.items ?? []); setUnavailable(Boolean(d.unavailable)); }).catch(() => setUnavailable(true)); }, [loc.lat, loc.lon]);
  const place = [loc.district, loc.state, "India"].filter(Boolean).join(", ");
  const mapsSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hospital health centre pharmacy near ${place}`)}`;
  return <main class={wrap}><button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button><h1 class="text-2xl font-bold">🏥 {t("nav.map")}</h1><p class={card}>{t("finder.note")}</p>{(unavailable || items.length === 0) && <section role="status" class={card}><p>{t("finder.none")}</p><a class="mt-3 inline-flex min-h-12 items-center rounded-xl bg-teal-700 px-4 font-semibold text-white" href={mapsSearch} target="_blank" rel="noreferrer">🗺️ {hi ? "Google Maps में पास का इलाज खोजें" : "Search nearby care on Google Maps"}</a><p class="mt-2 text-sm">{hi ? "Maps की जानकारी ऐप द्वारा सत्यापित नहीं है। जाने से पहले फोन करके पुष्टि करें।" : "Map listings are not verified by this app. Call ahead before travelling."}</p></section>}{items.map((f) => <article class={card} key={f.id}><h2 class="text-lg font-bold">{f.name}</h2><p>{f.type || f.layer} · {f.source}</p>{f.last_verified && <p>{t("finder.verified")}: {f.last_verified}</p>}<a class="mt-2 inline-flex min-h-12 items-center rounded-xl border px-4" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lon}`}>🧭 {t("finder.directions")}</a>{f.phone && <a class="ml-2 inline-flex min-h-12 items-center rounded-xl border px-4" href={`tel:${f.phone}`}>📞 {f.phone}</a>}</article>)}</main>;
}

type ChatMessage = { role: "user" | "assistant"; content: string };
type SpeechRecognitionResultEvent = Event & { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: SpeechRecognitionResultEvent) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void };

export function SymptomNotes({ t, hi, onBack }: ToolProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [listening, setListening] = useState(false);
  async function send() {
    const text = draft.trim();
    if (!text || busy || !consent) return;
    const next: ChatMessage[] = [...messages, { role: "user" as const, content: text }].slice(-8);
    setMessages(next); setDraft(""); setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ language: hi ? "hi" : "en", messages: next }) });
      const data = await response.json() as { reply?: string; error?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || data.error || "chat_unavailable");
      setMessages((current) => [...current, { role: "assistant" as const, content: data.reply! }].slice(-8));
    } catch {
      setStatus(hi ? "अभी जवाब नहीं मिला। फिर कोशिश करें या स्वास्थ्यकर्मी से संपर्क करें।" : "I couldn’t get a reply. Try again, or contact a qualified health worker.");
    } finally { setBusy(false); }
  }
  function startVoice() {
    const SpeechRecognition = (window as Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition
      ?? (window as Window & { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!SpeechRecognition) { setStatus(hi ? "इस ब्राउज़र में आवाज़ की सुविधा नहीं है। कृपया लिखें।" : "Voice input is not available in this browser. Please type instead."); return; }
    if (!consent) { setStatus(hi ? "पहले सहमति दें।" : "Please agree to the chat privacy notice first."); return; }
    const recognition = new SpeechRecognition(); recognition.lang = hi ? "hi-IN" : "en-IN"; recognition.interimResults = false;
    recognition.onresult = (event) => setDraft(event.results[0]?.[0]?.transcript ?? "");
    recognition.onerror = () => setStatus(hi ? "आवाज़ नहीं मिली। कृपया लिखें।" : "Voice input failed. Please type instead.");
    recognition.onend = () => setListening(false);
    setListening(true); recognition.start();
  }
  return <main class={wrap}>
    <button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button>
    <h1 class="text-2xl font-bold">🗣️ {t("nav.chat")}</h1>
    <p class={card}>{hi ? "यह सहायक लक्षणों की सामान्य जानकारी दे सकता है, लेकिन बीमारी की पहचान या दवा की सलाह नहीं देता। आपातकाल में 112 या 108 पर कॉल करें।" : "This assistant can give general information about symptoms, but cannot identify an illness or recommend medicine. Call 112 or 108 in an emergency."}</p>
    <label class={`${card} flex items-start gap-3`}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.currentTarget.checked)} /><span>{hi ? "मैं समझता/समझती हूँ कि मेरे लिखे या बोले लक्षण Cloudflare Workers AI को जवाब बनाने के लिए भेजे जाएंगे। चैट इस डिवाइस पर सहेजी नहीं जाएगी। AI गलत हो सकता है; यह डॉक्टर का विकल्प नहीं है।" : "I agree that the symptoms I type or say will be sent to Cloudflare Workers AI to generate a reply. This chat is not saved on this device. AI can be wrong and is not a substitute for a clinician."}</span></label>
    <section class="rounded-2xl border bg-white p-4 shadow-sm" aria-label={hi ? "स्वास्थ्य चैट" : "Health chat"}>
      <div class="mb-4 grid max-h-96 gap-3 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && <p class="rounded-xl bg-teal-50 p-3">{hi ? "आपको क्या तकलीफ़ है? अपने शब्दों में बताएं।" : "What is troubling you? Describe it in your own words."}</p>}
        {messages.map((message, index) => <p key={index} class={`whitespace-pre-wrap rounded-xl p-3 ${message.role === "user" ? "ml-8 bg-teal-700 text-white" : "mr-8 bg-slate-100"}`}><b>{message.role === "user" ? (hi ? "आप" : "You") : "Saarthi"}: </b>{message.content}</p>)}
        {busy && <p class="mr-8 rounded-xl bg-slate-100 p-3" role="status">{hi ? "जवाब तैयार हो रहा है…" : "Preparing a reply…"}</p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void send(); }} class="flex flex-wrap gap-2">
        <input class="min-h-12 min-w-0 flex-1 rounded-xl border p-3" value={draft} onInput={(e) => setDraft(e.currentTarget.value)} maxLength={1200} disabled={!consent || busy} placeholder={hi ? "लक्षण लिखें…" : "Type your symptoms…"} aria-label={hi ? "लक्षण लिखें" : "Type your symptoms"} />
        <button type="button" onClick={startVoice} disabled={!consent || busy} class="min-h-12 rounded-xl border px-4 disabled:opacity-50" aria-label={hi ? "आवाज़ से बताएं" : "Speak symptoms"}>{listening ? "🔴" : "🎙️"}</button>
        <button type="submit" disabled={!consent || busy || !draft.trim()} class="min-h-12 rounded-xl bg-teal-700 px-5 font-semibold text-white disabled:opacity-50">{hi ? "भेजें" : "Send"}</button>
      </form>
      {status && <p class="mt-3 text-sm text-amber-800" role="status">{status}</p>}
      <p class="mt-3 text-xs text-slate-600">{hi ? "जवाब सामान्य AI जानकारी है। गंभीर या बढ़ते लक्षणों में स्वास्थ्यकर्मी से संपर्क करें।" : "Replies are general AI information. Contact a health worker for severe or worsening symptoms."}</p>
    </section>
    <a class="inline-flex min-h-12 items-center rounded-xl bg-red-700 px-4 font-semibold text-white" href="tel:112">🚨 {t("common.emergency")}</a>
  </main>;
}

type Medicine = { genericName: string; drugClass: string; brands: string; usedFor: string; typicalStatus: string };

export function Scanner({ t, hi, onBack }: ToolProps) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) { setItems([]); setSearched(false); setError(false); setLoading(false); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true); setError(false);
      fetch(`/api/medicines?q=${encodeURIComponent(value)}`, { signal: controller.signal })
        .then((response) => { if (!response.ok) throw new Error("lookup_failed"); return response.json() as Promise<{ items?: Medicine[] }>; })
        .then((data) => { setItems(data.items ?? []); setSearched(true); })
        .catch(() => { if (!controller.signal.aborted) { setError(true); setSearched(true); } })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  return <main class={wrap}>
    <button class="min-h-12 rounded-xl border px-4" onClick={onBack}>← {t("common.back")}</button>
    <h1 class="text-2xl font-bold">💊 {hi ? "दवा का नाम खोजें" : "Search a medicine name"}</h1>
    <p class={card}>{hi ? "दवा का सामान्य नाम या ब्रांड लिखें। यह अंतरराष्ट्रीय संदर्भ सूची है; किसी देश में मंज़ूरी या आपके लिए उपयुक्तता की पुष्टि नहीं करती। दवा लेने या बदलने से पहले फार्मासिस्ट या स्वास्थ्यकर्मी से पूछें।" : "Search by generic or brand name. This is an international reference list; it does not confirm approval in any country or whether a medicine is right for you. Ask a pharmacist or health worker before taking or changing medicine."}</p>
    <label class="block font-semibold">{hi ? "दवा का नाम" : "Medicine name"}
      <input class="mt-2 min-h-12 w-full rounded-xl border p-3" value={query} onInput={(e) => setQuery(e.currentTarget.value)} maxLength={100} placeholder={hi ? "जैसे: paracetamol" : "For example: paracetamol"} aria-label={hi ? "दवा का नाम" : "Medicine name"} />
    </label>
    {loading && <p role="status" class={card}>{hi ? "खोज रहे हैं…" : "Searching…"}</p>}
    {error && <p role="alert" class="rounded-xl bg-amber-100 p-3">{hi ? "दवा सूची उपलब्ध नहीं है। बाद में फिर कोशिश करें।" : "The medicine list is unavailable. Please try again later."}</p>}
    {searched && !loading && !error && items.length === 0 && <p role="status" class={card}>{hi ? "कोई मेल नहीं मिला। नाम की वर्तनी जाँचें।" : "No match found. Check the spelling or try another name."}</p>}
    {items.map((medicine, index) => <article class={card} key={`${medicine.genericName}-${index}`}>
      <h2 class="text-xl font-bold">{medicine.genericName}</h2>
      <p class="mt-1"><b>{hi ? "दवा वर्ग" : "Drug class"}:</b> {medicine.drugClass}</p>
      <p class="mt-1"><b>{hi ? "ब्रांड नाम" : "Brand names"}:</b> {medicine.brands}</p>
      <p class="mt-1"><b>{hi ? "सूची में बताया उपयोग" : "Listed use"}:</b> {medicine.usedFor}</p>
      <p class="mt-1"><b>{hi ? "सामान्य स्थिति" : "Typical status"}:</b> {medicine.typicalStatus}</p>
      <p class="mt-2 text-sm text-amber-800">{hi ? "स्थिति देश के अनुसार बदलती है; यह स्थानीय नियामक की मंज़ूरी का प्रमाण नहीं है।" : "Status varies by country; this is not proof of approval by your local regulator."}</p>
    </article>)}
    <a class="inline-flex min-h-12 items-center rounded-xl bg-red-700 px-4 font-semibold text-white" href="tel:112">🚨 {t("common.emergency")}</a>
  </main>;
}

