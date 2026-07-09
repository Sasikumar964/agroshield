import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listTrainingProgress, updateTrainingProgress } from "@/lib/app.functions";
import { TRAINING_MODULES } from "@/lib/seed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Play, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/training")({
  head: () => ({ meta: [{ title: "Training · AgroShield" }] }),
  component: TrainingPage,
});

function TrainingPage() {
  const fetchProgress = useServerFn(listTrainingProgress);
  const updateProgress = useServerFn(updateTrainingProgress);
  const qc = useQueryClient();
  const { data: progress } = useQuery({ queryKey: ["training"], queryFn: () => fetchProgress() });

  const getProgress = (id: string) => progress?.find((p) => p.module_id === id)?.progress ?? 0;

  async function bump(id: string) {
    const cur = getProgress(id);
    const next = Math.min(100, cur + 25);
    try {
      await updateProgress({ data: { module_id: id, progress: next } });
      qc.invalidateQueries({ queryKey: ["training"] });
      toast.success(next === 100 ? "Module completed" : `Progress: ${next}%`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  const grouped = TRAINING_MODULES.reduce<Record<string, typeof TRAINING_MODULES>>((acc, m) => {
    (acc[m.disease] ??= []).push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Training modules</h1>
        <p className="text-muted-foreground">Bite-sized lessons in multiple languages. Tap to begin and your progress is saved.</p>
      </div>
      {Object.entries(grouped).map(([disease, modules]) => (
        <section key={disease}>
          <h2 className="font-display text-xl font-semibold mb-3">{disease}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((m) => {
              const p = getProgress(m.id);
              const done = p >= 100;
              return (
                <Card key={m.id} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">{m.title}</CardTitle>
                      {done && <CheckCircle2 className="h-5 w-5 text-success shrink-0" />}
                    </div>
                    <div className="text-xs text-muted-foreground">{m.practice} · {m.duration}</div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 flex-1">
                    <div className="flex flex-wrap gap-1">
                      {m.languages.map((l) => (
                        <Badge key={l} variant="secondary" className="text-[10px]">{l}</Badge>
                      ))}
                    </div>
                    <div className="mt-auto space-y-2">
                      <Progress value={p} />
                      <Button onClick={() => bump(m.id)} size="sm" variant={done ? "outline" : "default"} className="w-full gap-2">
                        <Play className="h-4 w-4" /> {done ? "Review module" : p > 0 ? "Continue" : "Start module"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
