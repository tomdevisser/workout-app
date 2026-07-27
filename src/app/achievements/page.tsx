"use client";

import { useAppData } from "@/context/app-data";
import { Card, CardContent } from "@/components/ui/card";
import {
  bestMonthCount,
  bestWeekCount,
  daysSinceStart,
  getAchievements,
} from "@/lib/achievements";
import { Lock, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AchievementsPage() {
  const { data, ready } = useAppData();

  if (!ready || !data) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Laden…
      </div>
    );
  }

  const profile = data.settings.profile;
  const sessions = data.sessions.filter((s) => (s.profileId ?? profile) === profile);
  const weekBest = bestWeekCount(sessions);
  const monthBest = bestMonthCount(sessions);
  const trainingDays = daysSinceStart(sessions, data.settings.programStartDate);
  const achievements = getAchievements(
    sessions,
    profile,
    data.mealLogs,
    data.settings.dailyGoals?.[profile],
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="pt-2">
        <h1 className="font-heading text-2xl font-bold">Prestaties</h1>
        <p className="text-sm text-muted-foreground">
          {unlockedCount} van {achievements.length} behaald
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold tabular-nums">{weekBest}</p>
            <p className="text-[11px] text-muted-foreground">Beste week</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold tabular-nums">{monthBest}</p>
            <p className="text-[11px] text-muted-foreground">Beste maand</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-3 text-center">
            <p className="text-2xl font-bold tabular-nums">{trainingDays}</p>
            <p className="text-[11px] text-muted-foreground">Dagen actief</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-muted-foreground">Prestaties</h2>
        {achievements.map((a) => (
          <Card key={a.id} className={cn(!a.unlocked && "opacity-70")}>
            <CardContent className="flex items-center gap-3 py-2">
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  a.unlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}
              >
                {a.unlocked ? <Trophy className="size-4" /> : <Lock className="size-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{a.title}</p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full transition-all",
                      a.unlocked ? "bg-primary" : "bg-muted-foreground/40",
                    )}
                    style={{ width: `${(a.progress / a.target) * 100}%` }}
                  />
                </div>
              </div>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {a.progress}/{a.target}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
