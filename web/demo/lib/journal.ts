export const skills = {
  journal: { name: "Journal", description: "Gedanken & Tagesnotizen", tags: ["journal"], words: [] },
  fitness: { name: "Fitness", description: "Bewegung & Training", tags: ["fitness", "training", "bewegung"], words: ["trainiert", "training", "krafttraining", "workout", "spaziergang", "spazieren", "laufen", "gelaufen", "kniebeugen", "klimmzüge"] },
  nutrition: { name: "Nutrition", description: "Essen & Trinken", tags: ["nutrition", "fuel", "ernährung"], words: ["gegessen", "getrunken", "frühstück", "mittagessen", "abendessen", "mahlzeit", "haferflocken", "wasser", "gemüse", "reis"] },
  relax: { name: "Relax", description: "Ruhe & Regeneration", tags: ["relax", "entspannung", "erholung"], words: ["atemübung", "meditiert", "meditation", "pause", "erholung", "entspannt", "geschlafen", "schlaf"] },
  habits: { name: "Habits", description: "Routinen & Gewohnheiten", tags: ["habits", "habit", "routine"], words: ["routine", "gewohnheit", "täglich", "jeden tag", "morgenroutine", "abendroutine"] },
  planner: { name: "Planner", description: "Vorhaben & nächste Schritte", tags: ["planner", "plan", "planung"], words: ["morgen", "vorhaben", "termin", "geplant", "eingeplant", "aufgabe", "nächste woche"] },
};

export type Skill = keyof typeof skills;
export const skillIds = Object.keys(skills) as Skill[];
export type Assignment = { skill: Skill; reason: string };
export type Overrides = Partial<Record<Skill, boolean>>;
export type Entry = {
  id: string;
  text: string;
  tags: string[];
  assignments: Assignment[];
  createdAt: string;
  smartWeek: string | null;
};

export const STORAGE_KEY = "vitalos.journal.v1";
export const TAG_LIMIT = 16;
const TAG_PATTERN = /(?:^|[^\p{L}\p{N}_+/#-])[+#]([\p{L}\p{N}][\p{L}\p{N}_-]{0,31})(?![\p{L}\p{N}_-])/gu;
const VALID_TAG = /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,31}$/u;
const viennaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Vienna", year: "numeric", month: "2-digit", day: "2-digit",
});
const nextDate = new Intl.DateTimeFormat("de-AT", {
  timeZone: "UTC", day: "numeric", month: "long",
});

export function parseTagInput(value: string) {
  const tags = value.normalize("NFC").toLowerCase().split(/[\s,;]+/)
    .filter(Boolean).map((tag) => tag.replace(/^[+#]/, ""));
  return tags.length && tags.every((tag) => VALID_TAG.test(tag)) ? [...new Set(tags)] : null;
}

export function getTags(text: string, manualTags: string[]) {
  const inlineTags = [...text.normalize("NFC").toLowerCase().matchAll(TAG_PATTERN)].map((match) => match[1]);
  return [...new Set([...inlineTags, ...manualTags])];
}

export function classify(text: string, tags: string[], smart: boolean, overrides: Overrides): Assignment[] {
  if (!text.trim()) return [];
  const normalizedText = text.normalize("NFC").toLowerCase().replace(TAG_PATTERN, " ");
  const words = normalizedText.match(/[\p{L}\p{N}]+/gu) ?? [];
  const searchable = ` ${words.join(" ")} `;
  const assignments: Assignment[] = [{ skill: "journal", reason: "Der Originaltext bleibt im Journal." }];

  for (const skill of skillIds.slice(1)) {
    if (overrides[skill] === false) continue;
    const tag = tags.find((candidate) => skills[skill].tags.includes(candidate));
    const word = smart ? skills[skill].words.find((candidate) => searchable.includes(` ${candidate} `)) : undefined;

    if (tag) assignments.push({ skill, reason: `Tag +${tag} erkannt` });
    else if (overrides[skill]) assignments.push({ skill, reason: "Von dir zugeordnet" });
    else if (word) assignments.push({ skill, reason: `Stichwort „${word}“ erkannt` });
  }

  return assignments;
}

export function getWeek(now: Date) {
  const parts = viennaDate.formatToParts(now);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  const monday = new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  const key = monday.toISOString().slice(0, 10);
  monday.setUTCDate(monday.getUTCDate() + 7);
  return { key, next: nextDate.format(monday) };
}

export function readEntries(): Entry[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

export async function appendEntry(
  draft: Pick<Entry, "text" | "tags" | "assignments">,
  smart: boolean,
): Promise<{ entries: Entry[]; saved: boolean }> {
  function commit() {
    const entries = readEntries();
    const now = new Date();
    const week = getWeek(now).key;

    if (smart && entries.some((entry) => entry.smartWeek === week)) {
      return { entries, saved: false };
    }

    const entry = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: now.toISOString(),
      smartWeek: smart ? week : null,
    };

    const updated = [entry, ...entries];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return { entries: updated, saved: true };
  }

  return navigator.locks ? navigator.locks.request(STORAGE_KEY, commit) : commit();
}
