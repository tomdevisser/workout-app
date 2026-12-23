"use client";

import { useState } from "react";
import { WorkoutSession } from "@/lib/types";
import {
  countInCurrentMonth,
  currentStreakWeeks,
  exerciseWeightHistory,
  listLoggedVariantKeys,
  variantKeyToLabel,
  workoutsPerWeek,
} from "@/lib/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeekBarChart } from "@/components/charts/week-bar-chart";
import { WeightLineChart } from "@/components/charts/weight-line-chart";

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-lg bg-muted py-3">
      <p className="text-xl font-bold tabular-nums">{value}</p>
      <p className="text-center text-[10px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}

export function AnalyticsView({ sessions }: { sessions: WorkoutSession[] }) {
  const loggedVariantKeys = listLoggedVariantKeys(sessions);
  const [selectedKey, setSelectedKey] = useState(loggedVariantKeys[0] ?? "");

  if (sessions.length === 0) {
    return (
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Nog geen data. Rond je eerste workout af om je voortgang hier te zien.
      </p>
    );
  }

  const weeks = workoutsPerWeek(sessions, 10);
  const thisWeek = weeks[weeks.length - 1]?.count ?? 0;
  const streak = currentStreakWeeks(sessions);
  const weightHistory = selectedKey ? exerciseWeightHistory(sessions, selectedKey) : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-2">
        <StatTile label="Totaal workouts" value={sessions.length} />
        <StatTile label="Deze week" value={thisWeek} />
        <StatTile label="Deze maand" value={countInCurrentMonth(sessions)} />
        <StatTile label="Weken op rij" value={streak} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workouts per week</CardTitle>
        </CardHeader>
        <CardContent>
          <WeekBarChart data={weeks} />
        </CardContent>
      </Card>

      {loggedVariantKeys.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gewichtsprogressie</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              {loggedVariantKeys.map((key) => (
                <option key={key} value={key}>
                  {variantKeyToLabel(key, sessions)}
                </option>
              ))}
            </select>
            <WeightLineChart points={weightHistory} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
