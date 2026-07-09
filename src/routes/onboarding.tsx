import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getProfile, upsertProfile } from "@/lib/app.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sprout } from "lucide-react";
import { toast } from "sonner";
import { LANGUAGES } from "@/lib/seed";

export const Route = createFileRoute("/onboarding")({
  ssr: false,
  head: () => ({ meta: [{ title: "Complete your farm profile · AgroShield" }] }),
  component: Onboarding,
});

function Onboarding() {
  const navigate = useNavigate();
  const fetchProfile = useServerFn(getProfile);
  const saveProfile = useServerFn(upsertProfile);

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    farmer_name: "",
    farm_name: "",
    district: "",
    state: "",
    farm_type: "Poultry",
    flock_size: 100,
    phone: "",
    language: "en",
  });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { navigate({ to: "/auth", replace: true }); return; }
      const p = await fetchProfile();
      if (p?.onboarded) { navigate({ to: "/dashboard", replace: true }); return; }
      if (p) setForm((f) => ({ ...f, farmer_name: p.farmer_name ?? "", language: p.language ?? "en" }));
      setLoading(false);
    })();
  }, [navigate, fetchProfile]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveProfile({ data: { ...form, flock_size: Number(form.flock_size) } });
      toast.success("Farm profile saved");
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-background surface-grad px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center"><Sprout className="h-5 w-5" /></div>
          <div className="font-display font-bold text-xl">Tell us about your farm</div>
        </div>
        <form onSubmit={submit} className="rounded-2xl border bg-card p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Farmer name"><Input required value={form.farmer_name} onChange={(e) => setForm({ ...form, farmer_name: e.target.value })} /></Field>
            <Field label="Farm name"><Input required value={form.farm_name} onChange={(e) => setForm({ ...form, farm_name: e.target.value })} /></Field>
            <Field label="District"><Input required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></Field>
            <Field label="State"><Input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></Field>
            <Field label="Farm type">
              <Select value={form.farm_type} onValueChange={(v) => setForm({ ...form, farm_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Poultry","Piggery","Cattle / Dairy","Goat / Sheep","Mixed"].map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Flock / herd size"><Input type="number" min={0} required value={form.flock_size} onChange={(e) => setForm({ ...form, flock_size: Number(e.target.value) })} /></Field>
            <Field label="Phone"><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Preferred language">
              <Select value={form.language} onValueChange={(v) => setForm({ ...form, language: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Button type="submit" className="w-full">Save and continue</Button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
