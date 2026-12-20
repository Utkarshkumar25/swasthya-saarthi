// Language registry: drop bn.json, mr.json, ta.json ... into this folder and it appears in the chooser.
const mods = import.meta.glob("./*.json", { eager: true, import: "default" }) as Record<string, Record<string, string>>;

export const languages = Object.entries(mods).map(([path, dict]) => ({
  code: path.replace("./", "").replace(".json", ""),
  native: dict["_meta.native"],
  speech: dict["_meta.speech"],
  dict,
}));

export function makeT(code: string) {
  const dict = languages.find((l) => l.code === code)?.dict ?? languages.find((l) => l.code === "en")!.dict;
  const en = languages.find((l) => l.code === "en")!.dict;
  return (key: string) => dict[key] ?? en[key] ?? key;
}
