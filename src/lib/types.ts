export type WorkoutId = "A" | "B";

export type ProfileId = "tom" | "ayse";

export type ExerciseCategory =
  | "squat"
  | "lunge"
  | "hinge"
  | "horizontal-press"
  | "vertical-press"
  | "row"
  | "pulldown"
  | "lateral-raise"
  | "curl"
  | "triceps"
  | "core"
  | "hip-isolation"
  | "leg-extension"
  | "hip-thrust"
  | "chest-fly"
  | "leg-curl"
  | "cardio";

export interface ExerciseDef {
  id: string;
  name: string;
  alternative: string;
  // Alleen nodig als het alternatief een ander doel heeft (bv. seconden i.p.v. reps).
  alternativeTarget?: Pick<ExerciseLog, "unit" | "repsMin" | "repsMax">;
  defaultSets: number;
  repsMin: number;
  repsMax: number;
  unit: "reps" | "seconds";
  restSeconds: number;
  perSide?: boolean;
  bodyweight?: boolean;
  // Oefening die Tom en Ayse op dezelfde dag samen doen.
  together?: boolean;
  startWeight?: number;
  category: ExerciseCategory;
  tip: string;
  gif?: string;
}

export interface CardioTarget {
  name: string;
  target: string;
}

export interface WorkoutTemplate {
  id: WorkoutId;
  name: string;
  warmup?: string;
  exercises: ExerciseDef[];
  // Afsluitende cardio; wordt gelogd via de cardio-kaart (WorkoutSession.cardio).
  cardio?: CardioTarget;
}

export interface Profile {
  id: ProfileId;
  label: string;
  templates: WorkoutTemplate[];
}

export interface SetLog {
  setNumber: number;
  weight: number | null;
  reps: number | null;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  name: string;
  unit: "reps" | "seconds";
  perSide?: boolean;
  bodyweight?: boolean;
  usingAlternative?: boolean;
  repsMin: number;
  repsMax: number;
  sets: SetLog[];
}

export interface CardioLog {
  minutes: number;
  distanceKm: number;
  inclinePercent?: number;
}

export interface WorkoutSession {
  id: string;
  profileId?: ProfileId;
  templateId: WorkoutId;
  dateStart: string;
  dateEnd?: string;
  exercises: ExerciseLog[];
  cardio?: CardioLog;
  notes?: string;
}

export interface StretchLog {
  stretchId: string;
  // Naam op het moment van loggen, zodat de historie blijft kloppen.
  name: string;
  completed: boolean;
}

export interface StretchSession {
  id: string;
  profileId: ProfileId;
  dateStart: string;
  dateEnd?: string;
  stretches: StretchLog[];
}

export interface DailyGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Settings {
  profile: ProfileId;
  programStartDate: string;
  lastUsedWeights: Record<string, number>;
  dailyGoals?: Partial<Record<ProfileId, DailyGoals>>;
}

export interface MealLog {
  id: string;
  date: string;
  time: string;
  name: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  estimated: boolean;
  rawDescription?: string;
}

export interface AppData {
  version: number;
  settings: Settings;
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  mealLogs: MealLog[];
  stretchSessions: StretchSession[];
  activeStretchSession: StretchSession | null;
}
