import { ExerciseDef, Profile, ProfileId, WorkoutId, WorkoutTemplate } from "./types";

// Tom: Full-body A/B, 3x per week, weken alternerend A-B-A / B-A-B.
// Dat komt neer op simpelweg elke sessie afwisselen tussen A en B.
// IDs van al bestaande oefeningen blijven ongewijzigd (ook bij verhuizing
// tussen dag A/B), zodat de bijgehouden progressie (lastUsedWeights) behouden
// blijft. Verandert de hoofdvariant, dan krijgt de oefening een nieuwe id en
// verhuist het oude gewicht via LEGACY_WEIGHT_MIGRATIONS in storage.ts.
const TOM_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "A",
    name: "Dag A",
    warmup: "5 min cardio, plus 1-2 lichte sets leg press",
    exercises: [
      {
        id: "b-leg-press",
        name: "Leg press",
        alternative: "Goblet squat (dumbbell)",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 120,
        category: "squat",
        tip: "Rug plat tegen de rugleuning, knieën niet volledig doorstrekken.",
      },
      {
        // Terug uit een eerder schema, met dezelfde id en dus dezelfde progressie.
        id: "a-db-bench-press",
        name: "Dumbbell bench press",
        alternative: "Chest press machine",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "horizontal-press",
        tip: "Schouderbladen samen, voeten stevig op de grond.",
        gif: "/exercise-gifs/Dumbbell-Press.gif",
      },
      {
        id: "a-bent-over-row",
        name: "Seated cable row",
        alternative: "Bent-over dumbbell row",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "row",
        tip: "Rug recht, trek de ellebogen naar achteren, borst vooruit.",
      },
      {
        id: "a-seated-leg-curl",
        name: "Seated leg curl",
        alternative: "Lying leg curl",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 15,
        unit: "reps",
        restSeconds: 75,
        category: "leg-curl",
        tip: "Bovenbenen vast onder het kussen, buig volledig en laat rustig terugkomen.",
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
        // Bewust een nieuwe id: onder b-tricep-extension staat het gewicht van de
        // cable pushdown, dat niet met een dumbbell te vergelijken is.
        id: "a-overhead-tricep-extension",
        name: "Overhead tricep extension (dumbbell)",
        alternative: "Cable tricep pushdown",
        defaultSets: 3,
        repsMin: 10,
        repsMax: 15,
        unit: "reps",
        restSeconds: 60,
        category: "triceps",
        tip: "Ellebogen dicht bij het hoofd, alleen de onderarm beweegt.",
        gif: "/exercise-gifs/Dumbbell-Triceps-Extension.gif",
      },
      {
        // Eén set = één interval; de rusttimer telt de 60 s rustig af.
        id: "a-row-intervals",
        name: "Roei-intervallen",
        alternative: "Fietsintervallen",
        defaultSets: 8,
        repsMin: 30,
        repsMax: 30,
        unit: "seconds",
        restSeconds: 60,
        category: "cardio",
        tip: "30 seconden stevig, daarna 60 seconden rustig doorbewegen.",
      },
    ],
  },
  {
    id: "B",
    name: "Dag B",
    warmup: "5 min cardio, plus 1-2 lichte sets RDL",
    exercises: [
      {
        id: "a-rdl",
        name: "Romanian deadlift (dumbbell)",
        alternative: "Romanian deadlift (barbell)",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 120,
        category: "hinge",
        tip: "Lichte knikbuiging, zak met een rechte rug, voel de hamstrings.",
        gif: "/exercise-gifs/Dumbbell-Romanian-Deadlift.gif",
      },
      {
        id: "b-pull-up",
        name: "Pull-up",
        alternative: "Lat pulldown",
        defaultSets: 3,
        repsMin: 6,
        repsMax: 10,
        unit: "reps",
        restSeconds: 90,
        bodyweight: true,
        category: "pulldown",
        tip: "Trek de borst richting de stang, schouders naar beneden en achteren.",
      },
      {
        id: "b-bulgarian-split-squat",
        name: "Bulgarian split squat",
        alternative: "Dumbbell lunges",
        defaultSets: 2,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        perSide: true,
        category: "lunge",
        tip: "Achterste voet op de bank, romp rechtop, zak gecontroleerd recht omlaag.",
        gif: "/exercise-gifs/Bodyweight-Bulgarian-Split-Squat.gif",
      },
      {
        id: "b-incline-press",
        name: "Incline dumbbell press",
        alternative: "Chest fly machine",
        defaultSets: 3,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 90,
        category: "horizontal-press",
        tip: "Bank op ~30°, schouderbladen samen, gecontroleerde beweging.",
        gif: "/exercise-gifs/Incline-Dumbbell-Press.gif",
      },
      {
        // Bewust een nieuwe id: onder b-bicep-curl staat het gewicht van de cable curl.
        id: "b-incline-curl",
        name: "Incline dumbbell curl",
        alternative: "Cable curl",
        defaultSets: 2,
        repsMin: 10,
        repsMax: 12,
        unit: "reps",
        restSeconds: 60,
        category: "curl",
        tip: "Bovenarmen recht omlaag laten hangen, ellebogen stil, geen zwaai.",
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
        id: "b-hanging-knee-raise",
        name: "Hanging knee raise",
        alternative: "Lying leg raise",
        defaultSets: 2,
        repsMin: 8,
        repsMax: 12,
        unit: "reps",
        restSeconds: 60,
        bodyweight: true,
        category: "core",
        tip: "Trek de knieën richting de borst, kantel het bekken, niet schommelen.",
      },
    ],
    cardio: { name: "Hardlopen", target: "10-15 min rustig" },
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
        // naar deze id, zie migrateLegacyWeights in storage.ts. Startgewicht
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
