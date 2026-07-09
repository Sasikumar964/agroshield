import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getProfile, getLatestRisk, listRecords } from "@/lib/app.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, AlertTriangle, Activity, ArrowRight, ClipboardList, Bell } from "lucide-react";
import { MOCK_ALERTS } from "@/lib/seed";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard · AgroShield" }] }),
  component: Dashboard,
});

function daysSince(iso: string | null | undefined) {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
}

function Dashboard() {
  const navigate = useNavigate();
  const fetchProfile = useServerFn(getProfile);
  const fetchRisk = useServerFn(getLatestRisk);
  const fetchRecords = useServerFn(listRecords);

  const profile = useQuery({ queryKey: ["profile"], queryFn: () => fetchProfile() });
  const risk = useQuery({ queryKey: ["risk"], queryFn: () => fetchRisk() });
  const records = useQuery({ queryKey: ["records"], queryFn: () => fetchRecords() });

  useEffect(() => {
    if (profile.data && !profile.data.onboarded) navigate({ to: "/onboarding", replace: true });
  }, [profile.data, navigate]);

  const score = risk.data?.score ?? null;
  const level = risk.data?.level ?? null;

  const latestByType = (type: string) => records.data?.find((r) => r.entry_type === type) ?? null;
  const disinf = daysSince(latestByType("disinfection")?.entry_date);
  const vacc = daysSince(latestByType("vaccination")?.entry_date);
  const mort = daysSince(latestByType("mortality")?.entry_date);

  const sortedAlerts = [...MOCK_ALERTS].sort((a, b) => a.distanceKm - b.distanceKm);
  const nearest = sortedAlerts[0];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Namaste, {profile.data?.farmer_name?.split(" ")[0] ?? "Farmer"}</h1>
        <p className="text-muted-foreground">Here's the biosecurity snapshot for {profile.data?.farm_name ?? "your farm"}.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Biosecurity score</CardTitle></CardHeader>
          <CardContent>
            {score == null ? (
              <div className="space-y-3">
                <p className="text-muted-foreground text-sm">Run your first risk assessment to see your score.</p>
                <Button asChild size="sm"><Link to="/risk">Start assessment <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
              </div>
            ) : (
              <div>
                <div className="text-5xl font-display font-bold">{score}<span className="text-xl text-muted-foreground">/100</span></div>
                <Badge className={`mt-3 ${level === "low" ? "bg-success text-success-foreground" : level === "medium" ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"}`}>
                  {level === "low" ? "Low risk" : level === "medium" ? "Medium risk" : "High risk"}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Nearest disease alert</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display font-semibold text-lg">{nearest.disease}</div>
                <div className="text-sm text-muted-foreground">{nearest.location} · {nearest.distanceKm} km away</div>
                <p className="text-sm mt-2 max-w-prose">{nearest.summary}</p>
              </div>
              <Badge className={nearest.severity === "high" ? "bg-destructive text-destructive-foreground" : nearest.severity === "medium" ? "bg-warning text-warning-foreground" : "bg-secondary"}>
                {nearest.severity.toUpperCase()}
              </Badge>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/alerts">See all alerts</Link></Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4" /> Compliance tracker</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          <ComplianceTile label="Last disinfection" days={disinf} good={7} warn={14} />
          <ComplianceTile label="Last vaccination" days={vacc} good={90} warn={180} />
          <ComplianceTile label="Last mortality log" days={mort} good={30} warn={7} inverse />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Quick actions</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild><Link to="/records"><ClipboardList className="h-4 w-4 mr-2" /> Add log entry</Link></Button>
          <Button asChild variant="outline"><Link to="/risk"><ShieldCheck className="h-4 w-4 mr-2" /> Re-assess risk</Link></Button>
          <Button asChild variant="outline"><Link to="/alerts"><Bell className="h-4 w-4 mr-2" /> Review alerts</Link></Button>
          <Button variant="outline" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }}>Sign out</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ComplianceTile({ label, days, good, warn, inverse }: { label: string; days: number | null; good: number; warn: number; inverse?: boolean }) {
  let status: "ok" | "warn" | "bad" = "bad";
  if (days != null) {
    if (inverse) {
      status = days >= good ? "ok" : days >= warn ? "warn" : "bad";
    } else {
      status = days <= good ? "ok" : days <= warn ? "warn" : "bad";
    }
  }
  const cls = status === "ok" ? "bg-success/15 text-success border-success/30" : status === "warn" ? "bg-warning/15 text-warning-foreground border-warning/40" : "bg-destructive/15 text-destructive border-destructive/30";
  return (
    <div className={`rounded-xl border p-4 ${cls}`}>
      <div className="text-xs uppercase tracking-wider opacity-80">{label}</div>
      <div className="text-2xl font-display font-bold mt-1">
        {days == null ? "—" : `${days}d ago`}
      </div>
      <div className="text-xs mt-1 opacity-80">
        {status === "ok" ? "On track" : status === "warn" ? "Due soon" : "Action needed"}
      </div>
    </div>
  );
}
