import { ExerciseDef, Profile, ProfileId, WorkoutId, WorkoutTemplate } from "./types";

// Tom: Full-body A/B, 3x per week, weken alternerend A-B-A / B-A-B.
// Dat komt neer op simpelweg elke sessie afwisselen tussen A en B.
// IDs van al bestaande oefeningen blijven ongewijzigd (ook bij verhuizing
// tussen dag A/B of bij het omwisselen van hoofd- en alternatieve variant),
// zodat de bijgehouden progressie (lastUsedWeights) behouden blijft.
const TOM_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "A",
    name: "Workout A",
    exercises: [
      {
        id: "a-goblet-squat",
        name: "Goblet squat (dumbbell)",
        alternative: "Leg press",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "squat",
        tip: "Houd de borst omhoog, knieën in lijn met de tenen, zak diep.",
        gif: "/exercise-gifs/Dumbbell-Goblet-Squat.gif",
      },
      {
        id: "b-incline-press",
        name: "Incline dumbbell press",
        alternative: "Chest fly machine",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 120,
        category: "horizontal-press",
        tip: "Bank op ~30°, schouderbladen samen, gecontroleerde beweging.",
        gif: "/exercise-gifs/Incline-Dumbbell-Press.gif",
      },
      {
        // Was alternatief bij a-bent-over-row; nu hoofdvariant, zelfde id/progressie.
        id: "a-bent-over-row",
        name: "Seated cable row",
        alternative: "Bent-over dumbbell row",
        defaultSets: 3,
        repsMin: 12,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "row",
        tip: "Rug recht, trek de ellebogen naar achteren, borst vooruit.",
      },
      {
        id: "a-rdl",
        name: "Romanian deadlift (dumbbell)",
        alternative: "Romanian deadlift (barbell)",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 12,
        unit: "reps",
        restSeconds: 120,
        category: "hinge",
        tip: "Lichte knikbuiging, zak met een rechte rug, voel de hamstrings.",
        gif: "/exercise-gifs/Dumbbell-Romanian-Deadlift.gif",
      },
      {
        // Nieuw voor Tom. Naam/tip/gif hergebruikt van Ayse's hip thrust.
        id: "a-hip-thrust",
        name: "Hip thrust",
        alternative: "Glute bridge",
        defaultSets: 3,
        repsMin: 12,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "hip-thrust",
        tip: "Kin naar de borst, duw door de hielen, knijp de billen samen boven.",
        gif: "/exercise-gifs/bodyweight-hip-thrust.gif",
      },
      {
        // Was alternatief bij b-bicep-curl; nu hoofdvariant, zelfde id/progressie.
        id: "b-bicep-curl",
        name: "Cable curl",
        alternative: "Dumbbell bicep curl",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 12,
        unit: "reps",
        restSeconds: 60,
        category: "curl",
        tip: "Ellebogen dicht bij het lichaam, geen momentum gebruiken.",
      },
      {
        id: "a-plank",
        name: "Plank",
        alternative: "Dead bug",
        defaultSets: 3,
        repsMin: 30,
        repsMax: 45,
        unit: "seconds",
        restSeconds: 45,
        category: "core",
        tip: "Rechte lijn van hoofd tot hielen, buik aangespannen.",
        gif: "/exercise-gifs/plank.gif",
      },
    ],
  },
  {
    id: "B",
    name: "Workout B",
    exercises: [
      {
        // Was alternatief bij a-goblet-squat, dus geen volledig nieuwe progressie:
        // eerder gelogd leg press-gewicht (onder "a-goblet-squat::alt") wordt
        // eenmalig overgenomen naar deze id, zie migrateLegacyAltWeights in storage.ts.
        id: "b-leg-press",
        name: "Leg press",
        alternative: "Goblet squat (dumbbell)",
        defaultSets: 3,
        repsMin: 12,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "squat",
        tip: "Rug plat tegen de rugleuning, knieën niet volledig doorstrekken.",
      },
      {
        // Volledig nieuwe progressie: lat pulldown is gewicht-gebaseerd,
        // pull-ups zijn lichaamsgewicht — dus bewust GEEN id-hergebruik van
        // b-lat-pulldown. Reps lager dan de standaard 3x12 placeholder.
        id: "b-pull-up",
        name: "Pull-up",
        alternative: "Lat pulldown",
        defaultSets: 3,
        repsMin: 6,
        repsMax: 8,
        unit: "reps",
        restSeconds: 90,
        bodyweight: true,
        category: "pulldown",
        tip: "Trek de borst richting de stang, schouders naar beneden en achteren.",
      },
      {
        // Nieuw voor Tom. Naam/gif hergebruikt van Ayse's pectoral fly.
        id: "b-dumbbell-fly",
        name: "Dumbbell fly",
        alternative: "Chest fly machine",
        defaultSets: 3,
        repsMin: 12,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "chest-fly",
        tip: "Lichte buiging in de ellebogen, beweeg gecontroleerd naar elkaar toe.",
        gif: "/exercise-gifs/Pec-Fly-Chest.gif",
      },
      {
        id: "a-db-shoulder-press",
        name: "Dumbbell shoulder press (zittend)",
        alternative: "Machine shoulder press",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "vertical-press",
        tip: "Core aangespannen, druk recht omhoog zonder hol te rug.",
        gif: "/exercise-gifs/Dumbbell-Shoulder-Press.gif",
      },
      {
        id: "b-lateral-raise",
        name: "Dumbbell lateral raise (zittend)",
        alternative: "Cable lateral raise",
        defaultSets: 3,
        repsMin: 12,
        repsMax: 15,
        unit: "reps",
        restSeconds: 60,
        category: "lateral-raise",
        tip: "Lichte buiging in de ellebogen, til tot schouderhoogte, geen zwaai.",
        gif: "/exercise-gifs/Dumbbell-Lateral-Raise.gif",
      },
      {
        // Was alternatief bij b-tricep-extension; nu hoofdvariant, zelfde id/progressie.
        id: "b-tricep-extension",
        name: "Cable tricep pushdown",
        alternative: "Overhead tricep extension (dumbbell)",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 12,
        unit: "reps",
        restSeconds: 60,
        category: "triceps",
        tip: "Ellebogen dicht bij het lichaam, duw de stang volledig naar beneden.",
      },
    ],
  },
];

// Ayse: focus billen, strakkere buik & algehele fitheid, 2-4x per week.
// IDs van al bestaande oefeningen blijven ongewijzigd (ook bij verhuizing
// tussen dag A/B of bij het omwisselen van hoofd- en alternatieve variant),
// zodat de bijgehouden progressie (lastUsedWeights) behouden blijft.
const AYSE_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "A",
    name: "Dag A — Onderlichaam & billen",
    exercises: [
      {
        id: "ayse-a-hip-thrust",
        name: "Hip thrust",
        alternative: "Glute bridge",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 10,
        category: "hip-thrust",
        tip: "Kin naar de borst, duw door de hielen, knijp de billen samen boven.",
        gif: "/exercise-gifs/bodyweight-hip-thrust.gif",
      },
      {
        // Was alternatief bij ayse-a-goblet-squat, dus geen volledig nieuwe
        // progressie: eerder gelogd leg press-gewicht wordt eenmalig overgenomen
        // naar deze id, zie migrateLegacyAltWeights in storage.ts. Startgewicht
        // blijft een placeholder als fallback zolang er nog geen leg press-log is.
        id: "ayse-a-leg-press",
        name: "Leg press",
        alternative: "Goblet squat",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 20,
        category: "squat",
        tip: "Rug plat tegen de rugleuning, knieën niet volledig doorstrekken.",
      },
      {
        // Nieuw. Naam hergebruikt van Tom's "Seated cable row".
        id: "ayse-a-seated-row",
        name: "Seated cable row",
        alternative: "Low row",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 10,
        category: "row",
        tip: "Rug recht, trek de ellebogen naar achteren, borst vooruit.",
      },
      {
        // Nieuw. Alt-naam hergebruikt van Tom's oude bench press-slot.
        id: "ayse-a-chest-press",
        name: "Chest press machine",
        alternative: "Dumbbell bench press",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 10,
        category: "horizontal-press",
        tip: "Schouderbladen samen, druk recht naar voren.",
      },
      {
        id: "ayse-a-abductor",
        name: "Abductor",
        alternative: "Cable hip abduction",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 45,
        category: "hip-isolation",
        tip: "Rugleuning stevig, beweeg gecontroleerd naar buiten.",
      },
      {
        // Nieuw, bodyweight (geen gewicht).
        id: "ayse-a-bird-dog",
        name: "Bird dog (per kant)",
        alternative: "Dead bug",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        perSide: true,
        bodyweight: true,
        category: "core",
        tip: "Strek tegenovergestelde arm en been, houd de rug neutraal.",
      },
    ],
  },
  {
    id: "B",
    name: "Dag B — Bovenlichaam & buik",
    exercises: [
      {
        id: "ayse-a-rdl",
        name: "Romanian deadlift (dumbbell)",
        alternative: "Romanian deadlift (barbell)",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 4,
        category: "hinge",
        tip: "Lichte knikbuiging, zak met een rechte rug.",
        gif: "/exercise-gifs/Dumbbell-Romanian-Deadlift.gif",
      },
      {
        id: "ayse-b-lat-pulldown",
        name: "Lat pulldown",
        alternative: "Assisted pull-up",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 15,
        category: "pulldown",
        tip: "Trek met de ellebogen naar beneden, borst vooruit.",
        gif: "/exercise-gifs/Lat-Pulldown.gif",
      },
      {
        id: "ayse-b-shoulder-press",
        name: "Shoulder press",
        alternative: "Dumbbell shoulder press",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 5,
        category: "vertical-press",
        tip: "Core aangespannen, druk recht omhoog.",
      },
      {
        id: "ayse-b-lateral-raise",
        name: "Lateral raise",
        alternative: "Cable lateral raise",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 2,
        category: "lateral-raise",
        tip: "Lichte buiging in de ellebogen, til tot schouderhoogte.",
      },
      {
        id: "ayse-a-adductor",
        name: "Adductor",
        alternative: "Cable hip adduction",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        startWeight: 25,
        category: "hip-isolation",
        tip: "Beweeg de benen gecontroleerd naar binnen, geen zwaai.",
      },
      {
        // Superset met side plank hieronder: geen gewicht, gewoon twee losse
        // inputs naast elkaar (dead bug in reps, side plank in seconden).
        // Was alternatief bij ayse-b-plank; nu hoofdvariant, zelfde id.
        id: "ayse-b-plank",
        name: "Dead bug",
        alternative: "Plank",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 10,
        unit: "reps",
        restSeconds: 60,
        perSide: true,
        bodyweight: true,
        category: "core",
        tip: "Strek tegenovergestelde arm en been naar buiten, onderrug tegen de grond.",
      },
      {
        // Nieuw. Zelfde reeks als de vorige "Plank"-waarden als placeholder.
        id: "ayse-b-side-plank",
        name: "Side plank (per kant)",
        alternative: "Plank",
        defaultSets: 3,
        repsMin: 20,
        repsMax: 30,
        unit: "seconds",
        restSeconds: 60,
        perSide: true,
        category: "core",
        tip: "Stapel de voeten, hef de heup, houd het lichaam in een rechte lijn.",
      },
    ],
  },
];

export const PROFILES: Record<ProfileId, Profile> = {
  tom: { id: "tom", label: "Tom", templates: TOM_TEMPLATES },
  ayse: { id: "ayse", label: "Ayse", templates: AYSE_TEMPLATES },
};

export const PROFILE_LIST: Profile[] = [PROFILES.tom, PROFILES.ayse];

export function getTemplate(profileId: ProfileId, templateId: WorkoutId): WorkoutTemplate {
  const template = PROFILES[profileId].templates.find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template ${templateId} for profile ${profileId}`);
  return template;
}

export function getProfileTemplates(profileId: ProfileId): WorkoutTemplate[] {
  return PROFILES[profileId].templates;
}

export function getExerciseDef(exerciseId: string): ExerciseDef | undefined {
  for (const profile of PROFILE_LIST) {
    for (const template of profile.templates) {
      const exercise = template.exercises.find((e) => e.id === exerciseId);
      if (exercise) return exercise;
    }
  }
  return undefined;
}
