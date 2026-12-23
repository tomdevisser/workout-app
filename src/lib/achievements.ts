import { DailyGoals, MealLog, ProfileId, WorkoutSession } from "./types";

const PLANK_EXERCISE_IDS = new Set(["a-plank", "ayse-b-plank"]);
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const MACRO_TOLERANCE = 0.05;

function startOfWeekIso(iso: string): string {
  const d = new Date(iso);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function bestCountByKey(sessions: WorkoutSession[], keyFn: (iso: string) => string): number {
  const counts = new Map<string, number>();
  for (const s of sessions) {
    const key = keyFn(s.dateStart);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts.size > 0 ? Math.max(...counts.values()) : 0;
}

export function bestWeekCount(sessions: WorkoutSession[]): number {
  return bestCountByKey(sessions, startOfWeekIso);
}

export function bestMonthCount(sessions: WorkoutSession[]): number {
  return bestCountByKey(sessions, monthKey);
}

export function maxPlankSeconds(sessions: WorkoutSession[]): number {
  let max = 0;
  for (const s of sessions) {
    for (const ex of s.exercises) {
      const isPlank =
        PLANK_EXERCISE_IDS.has(ex.exerciseId) || (ex.name === "Plank" && ex.unit === "seconds");
      if (!isPlank) continue;
      for (const set of ex.sets) {
        if (set.completed && set.reps && set.reps > max) max = set.reps;
      }
    }
  }
  return max;
}

export function longestWeekStreak(sessions: WorkoutSession[]): number {
  const weekStarts = new Set<number>();
  for (const s of sessions) {
    weekStarts.add(new Date(startOfWeekIso(s.dateStart)).getTime());
  }
  const sorted = [...weekStarts].sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] - sorted[i - 1] === WEEK_MS) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

export function totalKgLifted(sessions: WorkoutSession[]): number {
  let total = 0;
  for (const s of sessions) {
    for (const ex of s.exercises) {
      for (const set of ex.sets) {
        if (set.completed) total += (set.weight ?? 0) * (set.reps ?? 0);
      }
    }
  }
  return Math.round(total);
}

export function totalCardioKm(sessions: WorkoutSession[]): number {
  let total = 0;
  for (const s of sessions) {
    if (s.cardio) total += s.cardio.distanceKm;
  }
  return Math.round(total * 10) / 10;
}

export function maxSingleRunKm(sessions: WorkoutSession[]): number {
  let max = 0;
  for (const s of sessions) {
    if (s.cardio && s.cardio.distanceKm > max) max = s.cardio.distanceKm;
  }
  return Math.round(max * 10) / 10;
}

export function cardioSessionCount(sessions: WorkoutSession[]): number {
  return sessions.filter((s) => !!s.cardio).length;
}

export function flawlessWorkoutCount(sessions: WorkoutSession[]): number {
  let count = 0;
  for (const s of sessions) {
    const allCompleted =
      s.exercises.length > 0 &&
      s.exercises.every((ex) => ex.sets.length > 0 && ex.sets.every((set) => set.completed));
    if (allCompleted) count += 1;
  }
  return count;
}

export function daysSinceStart(sessions: WorkoutSession[], fallbackIso: string): number {
  const earliest = sessions.reduce(
    (min, s) => (s.dateStart < min ? s.dateStart : min),
    sessions[0]?.dateStart ?? fallbackIso,
  );
  return Math.max(0, Math.floor((Date.now() - new Date(earliest).getTime()) / DAY_MS));
}

export function longestLoggingStreak(mealLogs: MealLog[]): number {
  const days = [...new Set(mealLogs.map((m) => m.date))].sort();
  if (days.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < days.length; i++) {
    const diff =
      new Date(`${days[i]}T00:00:00`).getTime() - new Date(`${days[i - 1]}T00:00:00`).getTime();
    if (diff === DAY_MS) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

export function allMacroGoalsHitDays(mealLogs: MealLog[], goals?: DailyGoals): number {
  if (!goals) return 0;
  const totals = new Map<string, { calories: number; protein: number; carbs: number; fat: number }>();
  for (const m of mealLogs) {
    const t = totals.get(m.date) ?? { calories: 0, protein: 0, carbs: 0, fat: 0 };
    t.calories += m.calories ?? 0;
    t.protein += m.protein ?? 0;
    t.carbs += m.carbs ?? 0;
    t.fat += m.fat ?? 0;
    totals.set(m.date, t);
  }
  const within = (actual: number, goal: number) =>
    goal > 0 && Math.abs(actual - goal) <= goal * MACRO_TOLERANCE;
  let count = 0;
  for (const t of totals.values()) {
    if (
      within(t.calories, goals.calories) &&
      within(t.protein, goals.protein) &&
      within(t.carbs, goals.carbs) &&
      within(t.fat, goals.fat)
    ) {
      count += 1;
    }
  }
  return count;
}

export interface Achievement {
  id: string;
  title: string;
  progress: number;
  target: number;
  unlocked: boolean;
}

export function getAchievements(
  sessions: WorkoutSession[],
  profile: ProfileId,
  mealLogs: MealLog[],
  goals?: DailyGoals,
): Achievement[] {
  const weekBest = bestWeekCount(sessions);
  const total = sessions.length;
  const plankMax = maxPlankSeconds(sessions);
  const streak = longestWeekStreak(sessions);
  const flawless = flawlessWorkoutCount(sessions);
  const kg = totalKgLifted(sessions);
  const kgTarget = profile === "ayse" ? 4000 : 10000;
  const loggingStreak = longestLoggingStreak(mealLogs);
  const macroHitDays = allMacroGoalsHitDays(mealLogs, goals);
  const cardioKmTotal = totalCardioKm(sessions);
  const cardioKmMax = maxSingleRunKm(sessions);
  const cardioCount = cardioSessionCount(sessions);

  const defs: Omit<Achievement, "unlocked">[] = [
    { id: "week-4", title: "4 workouts in één week", progress: Math.min(weekBest, 4), target: 4 },
    { id: "total-10", title: "10 workouts afgerond", progress: Math.min(total, 10), target: 10 },
    { id: "total-25", title: "25 workouts afgerond", progress: Math.min(total, 25), target: 25 },
    { id: "total-50", title: "50 workouts afgerond", progress: Math.min(total, 50), target: 50 },
    { id: "total-100", title: "100 workouts afgerond", progress: Math.min(total, 100), target: 100 },
    {
      id: "flawless-10",
      title: "10 flawless workouts afgerond",
      progress: Math.min(flawless, 10),
      target: 10,
    },
    {
      id: "plank-60",
      title: "Plank 1 minuut volgehouden",
      progress: Math.min(plankMax, 60),
      target: 60,
    },
    {
      id: "plank-120",
      title: "Plank 2 minuten volgehouden",
      progress: Math.min(plankMax, 120),
      target: 120,
    },
    { id: "streak-6", title: "6 weken op rij getraind", progress: Math.min(streak, 6), target: 6 },
    {
      id: "kg-total",
      title: `${kgTarget.toLocaleString("nl-NL")} kg getild in totaal`,
      progress: Math.min(kg, kgTarget),
      target: kgTarget,
    },
    {
      id: "log-streak-7",
      title: "7 dagen op rij voeding gelogd",
      progress: Math.min(loggingStreak, 7),
      target: 7,
    },
    {
      id: "macro-hit-5",
      title: "5x alle macro's binnen 5% gehaald",
      progress: Math.min(macroHitDays, 5),
      target: 5,
    },
    {
      id: "cardio-run-5",
      title: "5 km hardlopen in één sessie",
      progress: Math.min(cardioKmMax, 5),
      target: 5,
    },
    {
      id: "cardio-total-50",
      title: "50 km totaal hardgelopen",
      progress: Math.min(cardioKmTotal, 50),
      target: 50,
    },
    {
      id: "cardio-count-10",
      title: "10x cardio gelogd",
      progress: Math.min(cardioCount, 10),
      target: 10,
    },
  ];

  return defs.map((d) => ({ ...d, unlocked: d.progress >= d.target }));
}
