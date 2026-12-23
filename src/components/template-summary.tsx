import { repsRangeLabel } from "@/lib/workout-logic";
import { WorkoutTemplate } from "@/lib/types";

export function TemplateSummary({ template }: { template: WorkoutTemplate }) {
  return (
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      {template.warmup && <p>Warming-up: {template.warmup}</p>}
      <ul className="flex flex-col gap-1">
        {template.exercises.map((ex) => (
          <li key={ex.id} className="flex justify-between gap-2">
            <span>{ex.name}</span>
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
    </div>
  );
}
