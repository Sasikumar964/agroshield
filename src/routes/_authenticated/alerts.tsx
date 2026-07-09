import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listAcknowledgements, acknowledgeAlert } from "@/lib/app.functions";
import { MOCK_ALERTS, type AlertSeverity } from "@/lib/seed";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Check } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/alerts")({
  head: () => ({ meta: [{ title: "Alerts · AgroShield" }] }),
  component: AlertsPage,
});

const sevClass = (s: AlertSeverity) =>
  s === "high" ? "bg-destructive text-destructive-foreground"
  : s === "medium" ? "bg-warning text-warning-foreground"
  : "bg-secondary text-secondary-foreground";

function AlertsPage() {
  const fetchAcks = useServerFn(listAcknowledgements);
  const ack = useServerFn(acknowledgeAlert);
  const qc = useQueryClient();
  const { data: acks } = useQuery({ queryKey: ["acks"], queryFn: () => fetchAcks() });

  const dismissed = new Set(acks ?? []);
  const active = MOCK_ALERTS.filter((a) => !dismissed.has(a.id));
  const archived = MOCK_ALERTS.filter((a) => dismissed.has(a.id));

  async function dismiss(id: string) {
    try {
      await ack({ data: { alert_id: id } });
      qc.invalidateQueries({ queryKey: ["acks"] });
      toast.success("Acknowledged");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Disease alerts</h1>
        <p className="text-muted-foreground">Geo-tagged notifications from the DoAH&D surveillance network. Acknowledge an alert once you've reviewed it.</p>
      </div>

      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Active ({active.length})</h2>
        {active.length === 0 && <p className="text-muted-foreground text-sm">All caught up.</p>}
        <div className="space-y-3">
          {active.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={sevClass(a.severity)}>{a.severity.toUpperCase()}</Badge>
                    <span className="font-display font-semibold">{a.disease}</span>
                  </div>
                  <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.location} · {a.distanceKm} km</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format(new Date(a.reportedAt), "dd MMM, HH:mm")}</span>
                  </div>
                  <p className="text-sm mt-2 max-w-prose">{a.summary}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => dismiss(a.id)} className="gap-2 shrink-0">
                  <Check className="h-4 w-4" /> Acknowledge
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {archived.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3">Acknowledged ({archived.length})</h2>
          <div className="space-y-2">
            {archived.map((a) => (
              <div key={a.id} className="rounded-lg border bg-muted/30 px-4 py-3 flex justify-between items-center text-sm">
                <span><Badge className={sevClass(a.severity) + " mr-2"}>{a.severity}</Badge>{a.disease} — {a.location}</span>
                <span className="text-xs text-muted-foreground">acknowledged</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
