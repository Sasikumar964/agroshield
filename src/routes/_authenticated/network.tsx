import { createFileRoute } from "@tanstack/react-router";
import { STAKEHOLDERS } from "@/lib/seed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, FlaskConical, Megaphone } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/network")({
  head: () => ({ meta: [{ title: "Stakeholder network · AgroShield" }] }),
  component: NetworkPage,
});

function NetworkPage() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Your stakeholder network</h1>
        <p className="text-muted-foreground">One tap to reach your vet, lab, or District Veterinary Officer. Report outbreaks fast.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {STAKEHOLDERS.map((s) => (
          <Card key={s.role}>
            <CardContent className="p-5 space-y-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.role}</div>
              <div>
                <div className="font-display font-semibold text-lg leading-tight">{s.name}</div>
                <div className="text-sm text-muted-foreground">{s.designation}</div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> {s.location}</div>
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {s.phone}</div>
                {s.email && <div className="flex items-center gap-2 truncate"><Mail className="h-4 w-4 text-muted-foreground" /> {s.email}</div>}
              </div>
              <div className="flex gap-2 flex-wrap pt-1">
                <Button asChild size="sm" className="gap-2"><a href={`tel:${s.phone.replace(/\s+/g, "")}`}><Phone className="h-4 w-4" /> Call</a></Button>
                {s.email && <Button asChild size="sm" variant="outline" className="gap-2"><a href={`mailto:${s.email}`}><Mail className="h-4 w-4" /> Email</a></Button>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5 flex items-start gap-4">
            <div className="h-11 w-11 rounded-lg bg-primary/15 text-primary flex items-center justify-center"><FlaskConical className="h-5 w-5" /></div>
            <div className="flex-1">
              <div className="font-display font-semibold">Submit a lab sample</div>
              <p className="text-sm text-muted-foreground mt-1">Request collection from your accredited regional lab for confirmatory testing.</p>
              <Button size="sm" className="mt-3" onClick={() => toast.success("Sample request sent to RDDL Hebbal")}>Request pickup</Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-start gap-4">
            <div className="h-11 w-11 rounded-lg bg-destructive/15 text-destructive flex items-center justify-center"><Megaphone className="h-5 w-5" /></div>
            <div className="flex-1">
              <div className="font-display font-semibold">Report an outbreak</div>
              <p className="text-sm text-muted-foreground mt-1">Alert your DVO and trigger the state surveillance protocol within minutes.</p>
              <Button size="sm" variant="destructive" className="mt-3" onClick={() => toast.warning("Outbreak report sent to DVO Kolar")}>Report now</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
