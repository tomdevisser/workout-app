import { Heart } from "lucide-react";
import { repsRangeLabel } from "@/lib/workout-logic";
import { WorkoutTemplate } from "@/lib/types";

export function TemplateSummary({ template }: { template: WorkoutTemplate }) {
  return (
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      {template.warmup && <p>Warming-up: {template.warmup}</p>}
      <ul className="flex flex-col gap-1">
        {template.exercises.map((ex) => (
          <li key={ex.id} className="flex justify-between gap-2">
            <span>
              {ex.name}
              {ex.together && (
                <Heart
                  role="img"
                  aria-label="Samen"
                  className="ml-1.5 inline size-3 fill-current text-primary"
                />
              )}
            </span>
            <span className="shrink-0 tabular-nums">
              {ex.defaultSets}x{repsRangeLabel(ex.repsMin, ex.repsMax)}
              {ex.unit === "seconds" ? "s" : ""}
            </span>
          </li>
        ))}
        {template.cardio && (
          <li className="flex justify-between gap-2">
            <span>{template.cardio.name}</span>
            <span className="shrink-0 tabular-nums">{template.cardio.target}</span>
          </li>
        )}
      </ul>
      {template.exercises.some((ex) => ex.together) && (
        <p className="flex items-center gap-1.5 text-xs">
          <Heart className="size-3 fill-current text-primary" aria-hidden="true" />
          Deze doen jullie samen
        </p>
      )}
    </div>
  );
}
