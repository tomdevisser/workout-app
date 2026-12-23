"use client";

import { useState } from "react";
import { Check, CircleCheck, Film, Trash2 } from "lucide-react";
import { useAppData } from "@/context/app-data";
import {
  buildStretchSession,
  completedStretchCount,
  getStretchDef,
  isToday,
  STRETCHES,
} from "@/lib/stretches";
import { StretchSession } from "@/lib/types";
import { GifDialog, ViewingGif } from "@/components/gif-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("nl-NL", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function StretchHistory({ sessions }: { sessions: StretchSession[] }) {
  if (sessions.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-muted-foreground">Eerdere stretches</h2>
      {sessions.map((session) => (
        <Card key={session.id}>
          <CardContent className="py-1 text-sm">
            <details>
              <summary className="cursor-pointer">
                {formatDate(session.dateStart)}
                <span className="float-right tabular-nums text-muted-foreground">
                  {completedStretchCount(session)}/{session.stretches.length} stretches
                </span>
              </summary>
              <ul className="mt-2 flex flex-col gap-1 text-muted-foreground">
                {session.stretches.map((s) => (
                  <li key={s.stretchId} className="flex justify-between gap-2">
                    <span>{s.name}</span>
                    {s.completed ? (
                      <Check className="size-4 shrink-0 text-primary" role="img" aria-label="Gedaan" />
                    ) : (
                      <span className="shrink-0">Overgeslagen</span>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function StretchStart() {
  const { data, setActiveStretchSession } = useAppData();
  if (!data) return null;
  const profileId = data.settings.profile;
  const history = data.stretchSessions
    .filter((s) => s.profileId === profileId)
    .sort((a, b) => (a.dateStart < b.dateStart ? 1 : -1));
  const doneToday = history.some((s) => isToday(s.dateStart));

  return (
    <div className="flex flex-col gap-4 pb-4">
      <h1 className="pt-2 font-heading text-2xl font-bold">Stretches</h1>
      {doneToday && (
        <p className="flex items-center gap-2 rounded-xl bg-primary/10 px-3.5 py-3 text-sm font-medium text-primary">
          <CircleCheck className="size-4 shrink-0" /> Vandaag al gestretcht
        </p>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Dagelijkse stretches</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {STRETCHES.map((s) => (
              <li key={s.id} className="flex justify-between gap-2">
                <span>{s.name}</span>
                <span className="shrink-0 tabular-nums">{s.target}</span>
              </li>
            ))}
          </ul>
          <Button
            size="lg"
            variant={doneToday ? "secondary" : "default"}
            onClick={() => setActiveStretchSession(buildStretchSession(profileId))}
          >
            {doneToday ? "Nog een keer stretchen" : "Start stretches"}
          </Button>
        </CardContent>
      </Card>
      <StretchHistory sessions={history} />
    </div>
  );
}

function ActiveStretches({ session }: { session: StretchSession }) {
  const { setActiveStretchSession, finishStretchSession } = useAppData();
  const [confirm, setConfirm] = useState<"finish" | "discard" | null>(null);
  const [viewingGif, setViewingGif] = useState<ViewingGif | null>(null);
  const done = completedStretchCount(session);
  const total = session.stretches.length;

  function toggle(stretchId: string) {
    setActiveStretchSession({
      ...session,
      stretches: session.stretches.map((s) =>
        s.stretchId === stretchId ? { ...s, completed: !s.completed } : s,
      ),
    });
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="sticky top-0 z-10 -mx-4 bg-background/95 px-4 pb-2 pt-2 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-xl font-bold">Stretches</h1>
          <span className="text-xs text-muted-foreground">
            {done}/{total} stretches
          </span>
        </div>
        <Progress value={total ? (done / total) * 100 : 0} className="mt-2" />
      </div>

      {!isToday(session.dateStart) && (
        <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">
          Deze lijst is van {formatDate(session.dateStart)}. Rond hem af of annuleer hem om die van
          vandaag te starten.
        </p>
      )}

      {session.stretches.map((log) => {
        const def = getStretchDef(log.stretchId);
        return (
          <Card
            key={log.stretchId}
            className={cn(log.completed && "bg-primary/5 ring-primary/60")}
          >
            <CardContent className="flex flex-col items-start gap-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={log.completed}
                aria-label={log.name}
                onClick={() => toggle(log.stretchId)}
                className="flex w-full items-start justify-between gap-3 text-left"
              >
                <span className="flex flex-col gap-1">
                  <span className="font-heading text-base font-medium">{log.name}</span>
                  {def && (
                    <>
                      <span className="text-xs font-medium text-primary">{def.target}</span>
                      <span className="text-sm text-muted-foreground">{def.description}</span>
                    </>
                  )}
                </span>
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-md border transition-colors",
                    log.completed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input text-muted-foreground",
                  )}
                >
                  <Check className="size-4" />
                </span>
              </button>
              {def && (
                <button
                  type="button"
                  onClick={() => setViewingGif({ name: def.name, gif: def.gif })}
                  className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs text-muted-foreground"
                >
                  <Film className="size-3" />
                  Uitvoering
                </button>
              )}
            </CardContent>
          </Card>
        );
      })}

      <div className="flex flex-col gap-2">
        {confirm === "finish" ? (
          <div className="flex flex-col gap-2 rounded-lg border p-3">
            <p className="text-sm">
              {done < total ? `${done} van ${total} stretches afgevinkt. ` : ""}
              Stretches afronden en opslaan?
            </p>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={finishStretchSession}>
                Ja, afronden
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setConfirm(null)}>
                Terug
              </Button>
            </div>
          </div>
        ) : (
          <Button size="lg" disabled={done === 0} onClick={() => setConfirm("finish")}>
            Stretches voltooien
          </Button>
        )}
        {confirm === "discard" ? (
          <div className="flex flex-col gap-2 rounded-lg border border-destructive/40 p-3">
            <p className="text-sm">
              Stretches annuleren zonder op te slaan? Dit kan niet ongedaan worden gemaakt.
            </p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => setActiveStretchSession(null)}
              >
                Ja, annuleren
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setConfirm(null)}>
                Terug
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setConfirm("discard")}>
            <Trash2 className="size-3.5" /> Stretches annuleren
          </Button>
        )}
      </div>

      <GifDialog viewing={viewingGif} onClose={() => setViewingGif(null)} />
    </div>
  );
}

export default function StretchesPage() {
  const { data, ready } = useAppData();

  if (!ready || !data) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Laden…
      </div>
    );
  }

  return data.activeStretchSession ? (
    <ActiveStretches session={data.activeStretchSession} />
  ) : (
    <StretchStart />
  );
}
