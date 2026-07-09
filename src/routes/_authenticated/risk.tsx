import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { computeRisk, type RiskInputs } from "@/lib/risk";
import { saveRiskAssessment } from "@/lib/app.functions";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/risk")({
  head: () => ({ meta: [{ title: "Risk assessment · AgroShield" }] }),
  component: RiskPage,
});

function RiskPage() {
  const save = useServerFn(saveRiskAssessment);
  const qc = useQueryClient();
  const [inputs, setInputs] = useState<RiskInputs>({
    flockSize: 500,
    visitorsPerWeek: 4,
    vaccinationStatus: "partial",
    nearbyOutbreakKm: 50,
    waterSource: "borewell",
    hasFootbath: true,
    isolatesSickAnimals: true,
    recentMortality: 0,
  });
  const [result, setResult] = useState<ReturnType<typeof computeRisk> | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof RiskInputs>(k: K, v: RiskInputs[K]) {
    setInputs((prev) => ({ ...prev, [k]: v }));
  }

  async function onCompute() {
    const r = computeRisk(inputs);
    setResult(r);
    setSaving(true);
    try {
      await save({ data: { score: r.score, level: r.level, inputs, recommendations: r.recommendations } });
      qc.invalidateQueries({ queryKey: ["risk"] });
      toast.success("Assessment saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Risk assessment</h1>
        <p className="text-muted-foreground">Answer a few questions about your farm. We'll calculate your biosecurity score and recommend concrete actions.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Your farm right now</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <Row label="Flock / herd size">
              <Input type="number" min={0} value={inputs.flockSize} onChange={(e) => set("flockSize", Number(e.target.value))} />
            </Row>
            <Row label="Visitors per week">
              <Input type="number" min={0} value={inputs.visitorsPerWeek} onChange={(e) => set("visitorsPerWeek", Number(e.target.value))} />
            </Row>
            <Row label="Vaccination status">
              <Select value={inputs.vaccinationStatus} onValueChange={(v) => set("vaccinationStatus", v as RiskInputs["vaccinationStatus"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Up to date</SelectItem>
                  <SelectItem value="partial">Partially done</SelectItem>
                  <SelectItem value="none">Not vaccinated</SelectItem>
                </SelectContent>
              </Select>
            </Row>
            <Row label="Nearest known outbreak (km)">
              <Input type="number" min={0} value={inputs.nearbyOutbreakKm} onChange={(e) => set("nearbyOutbreakKm", Number(e.target.value))} />
            </Row>
            <Row label="Water source">
              <Select value={inputs.waterSource} onValueChange={(v) => set("waterSource", v as RiskInputs["waterSource"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="borewell">Borewell</SelectItem>
                  <SelectItem value="municipal">Municipal</SelectItem>
                  <SelectItem value="open">Open / pond / river</SelectItem>
                </SelectContent>
              </Select>
            </Row>
            <Row label="Recent unexplained mortality (last 7 days)">
              <Input type="number" min={0} value={inputs.recentMortality} onChange={(e) => set("recentMortality", Number(e.target.value))} />
            </Row>
            <Row label="Footbath / disinfection at shed entry">
              <Switch checked={inputs.hasFootbath} onCheckedChange={(v) => set("hasFootbath", v)} />
            </Row>
            <Row label="Isolation pen for sick animals">
              <Switch checked={inputs.isolatesSickAnimals} onCheckedChange={(v) => set("isolatesSickAnimals", v)} />
            </Row>
            <Button onClick={onCompute} disabled={saving} size="lg" className="w-full">{saving ? "Saving…" : "Calculate biosecurity score"}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Result</CardTitle></CardHeader>
          <CardContent>
            {!result ? (
              <p className="text-muted-foreground">Submit the form to see your score and tailored action plan.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-baseline gap-3">
                  <div className="text-6xl font-display font-bold">{result.score}</div>
                  <div className="text-muted-foreground">/100</div>
                  <Badge className={`ml-auto ${result.level === "low" ? "bg-success text-success-foreground" : result.level === "medium" ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"}`}>
                    {result.level.toUpperCase()} RISK
                  </Badge>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full ${result.level === "low" ? "bg-success" : result.level === "medium" ? "bg-warning" : "bg-destructive"}`} style={{ width: `${result.score}%` }} />
                </div>
                <div>
                  <div className="font-medium mb-2">Recommended actions</div>
                  <ul className="space-y-2">
                    {result.recommendations.map((r, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] sm:items-center gap-2">
      <Label className="text-sm">{label}</Label>
      <div className="min-w-[180px]">{children}</div>
    </div>
  );
}
