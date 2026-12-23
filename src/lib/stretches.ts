import { genId } from "./storage";
import { ProfileId, StretchSession } from "./types";

export interface StretchDef {
  id: string;
  name: string;
  target: string;
  description: string;
  gif: string;
}

export const STRETCHES: StretchDef[] = [
  {
    id: "hip-flexor",
    name: "Staande heupbuiger-stretch",
    target: "2 × 30 s per kant",
    description:
      "Zet een grote stap naar voren en houd je achterste hiel van de grond. Buig beide knieën licht, span je achterste bil aan en kantel je bekken naar achteren. Je voelt het voor in de heup van je achterste been.",
    gif: "/stretch-gifs/hip-flexor.webp",
  },
  {
    id: "forward-fold",
    name: "Staande vooroverbuiging",
    target: "2 × 30 s",
    description:
      "Zet je voeten op heupbreedte, houd je knieën licht gebogen en duw je heupen naar achteren. Laat je bovenlichaam hangen en strek je benen dan langzaam iets verder.",
    gif: "/stretch-gifs/forward-fold.webp",
  },
  {
    id: "side-lunge",
    name: "Zijwaartse uitvalspas",
    target: "2 × 30 s per kant",
    description:
      "Zet je voeten wijd, buig één knie en houd het andere been gestrekt met je voet plat op de grond. Je voelt het aan de binnenkant van je gestrekte been.",
    gif: "/stretch-gifs/side-lunge.webp",
  },
  {
    id: "pigeon",
    name: "Pigeon",
    target: "2 × 30 s per kant",
    description: "Leg je voorste been gebogen voor je en strek het andere naar achteren.",
    gif: "/stretch-gifs/pigeon.gif",
  },
  {
    id: "chest",
    name: "Borst-stretch per kant",
    target: "2 × 30 s per kant",
    description:
      "Zet één onderarm tegen een muur of deurpost, met je elleboog op schouderhoogte. Draai je bovenlichaam rustig van je arm weg.",
    gif: "/stretch-gifs/chest.webp",
  },
  {
    id: "lat-bench",
    name: "Lat-stretch op bankje",
    target: "2 × 30 s",
    description: "Kniel voor een bankje, leg je ellebogen erop en laat je borst zakken.",
    gif: "/stretch-gifs/lat-bench.webp",
  },
];

export function getStretchDef(stretchId: string): StretchDef | undefined {
  return STRETCHES.find((s) => s.id === stretchId);
}

export function buildStretchSession(profileId: ProfileId): StretchSession {
  return {
    id: genId("stretch"),
    profileId,
    dateStart: new Date().toISOString(),
    stretches: STRETCHES.map((s) => ({ stretchId: s.id, name: s.name, completed: false })),
  };
}

export function completedStretchCount(session: StretchSession): number {
  return session.stretches.filter((s) => s.completed).length;
}

export function isToday(iso: string): boolean {
  return new Date(iso).toDateString() === new Date().toDateString();
}
