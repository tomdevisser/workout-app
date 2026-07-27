import { WorkoutSession } from "./types";

const PLANK_EXERCISE_IDS = new Set(["a-plank", "ayse-b-plank"]);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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
      if (!PLANK_EXERCISE_IDS.has(ex.exerciseId)) continue;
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

export interface Achievement {
  id: string;
  title: string;
  progress: number;
  target: number;
  unlocked: boolean;
}

export function getAchievements(sessions: WorkoutSession[]): Achievement[] {
  const weekBest = bestWeekCount(sessions);
  const total = sessions.length;
  const plankMax = maxPlankSeconds(sessions);
  const streak = longestWeekStreak(sessions);

  const defs: Omit<Achievement, "unlocked">[] = [
    { id: "week-4", title: "4 workouts in één week", progress: Math.min(weekBest, 4), target: 4 },
    { id: "total-10", title: "10 workouts afgerond", progress: Math.min(total, 10), target: 10 },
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
  ];

  return defs.map((d) => ({ ...d, unlocked: d.progress >= d.target }));
}
