import { AppData, MealLog, Settings, WorkoutSession } from "./types";

const STORAGE_KEY = "workout-app-data";
const DATA_VERSION = 1;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultSettings(): Settings {
  return {
    profile: "tom",
    programStartDate: todayIso(),
    lastUsedWeights: {},
  };
}

// Eenmalige migratie: sommige oefeningen waren eerder alleen bekend als
// "alternatief" van een andere oefening (bv. Leg press was het alternatief
// van Goblet squat, zie exerciseVariantKey) en zijn nu een eigen hoofdoefening
// met een eigen id. Zolang er nog geen gewicht bekend is onder de nieuwe id,
// hergebruiken we het gewicht dat destijds onder de oude alternatief-key
// werd gelogd, zodat de progressie niet als "nieuw" begint.
// Omgekeerd geldt hetzelfde voor hoofdoefeningen die nu een alternatief zijn.
const LEGACY_WEIGHT_MIGRATIONS: Record<string, string> = {
  "a-goblet-squat::alt": "b-leg-press", // Tom: Leg press
  "ayse-a-goblet-squat::alt": "ayse-a-leg-press", // Ayse: Leg press
  "ayse-a-leg-press::alt": "ayse-a-goblet-squat", // Ayse: Goblet squat
  // Tom: hoofdoefeningen uit het vorige schema die nu het alternatief zijn.
  "a-goblet-squat": "b-leg-press::alt", // Goblet squat
  "b-tricep-extension": "a-overhead-tricep-extension::alt", // Cable tricep pushdown
  "b-bicep-curl": "b-incline-curl::alt", // Cable curl
};

function migrateLegacyWeights(
  lastUsedWeights: Record<string, number>,
): Record<string, number> {
  const result = { ...lastUsedWeights };
  for (const [oldKey, newId] of Object.entries(LEGACY_WEIGHT_MIGRATIONS)) {
    if (result[oldKey] !== undefined && result[newId] === undefined) {
      result[newId] = result[oldKey];
    }
  }
  return result;
}

function defaultData(): AppData {
  return {
    version: DATA_VERSION,
    settings: defaultSettings(),
    sessions: [],
    activeSession: null,
    mealLogs: [],
    stretchSessions: [],
    activeStretchSession: null,
  };
}

export function loadData(): AppData {
  if (typeof window === "undefined") return defaultData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const settings = { ...defaultSettings(), ...parsed.settings };
    return {
      version: DATA_VERSION,
      settings: {
        ...settings,
        lastUsedWeights: migrateLegacyWeights(settings.lastUsedWeights),
      },
      sessions: parsed.sessions ?? [],
      activeSession: parsed.activeSession ?? null,
      mealLogs: parsed.mealLogs ?? [],
      stretchSessions: parsed.stretchSessions ?? [],
      activeStretchSession: parsed.activeStretchSession ?? null,
    };
  } catch (err) {
    console.error("Kon opgeslagen data niet lezen, val terug op standaard.", err);
    return defaultData();
  }
}

export function saveData(data: AppData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportDataToFile(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = todayIso();
  a.href = url;
  a.download = `workout-app-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function importDataFromFile(file: File): Promise<AppData> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<AppData>;
  const settings = { ...defaultSettings(), ...parsed.settings };
  const merged: AppData = {
    version: DATA_VERSION,
    settings: {
      ...settings,
      lastUsedWeights: migrateLegacyWeights(settings.lastUsedWeights),
    },
    sessions: parsed.sessions ?? [],
    activeSession: parsed.activeSession ?? null,
    mealLogs: parsed.mealLogs ?? [],
    stretchSessions: parsed.stretchSessions ?? [],
    activeStretchSession: parsed.activeStretchSession ?? null,
  };
  saveData(merged);
  return merged;
}

export function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function sortSessionsDesc(sessions: WorkoutSession[]): WorkoutSession[] {
  return [...sessions].sort((a, b) => (a.dateStart < b.dateStart ? 1 : -1));
}

export function mealsForDate(meals: MealLog[], date: string): MealLog[] {
  return meals.filter((m) => m.date === date).sort((a, b) => (a.time < b.time ? -1 : 1));
}
