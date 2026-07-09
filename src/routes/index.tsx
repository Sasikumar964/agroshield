import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Bell, GraduationCap, ClipboardList, Users, Sprout, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgroShield — Biosecurity & Farm Management for Indian Livestock Farmers" },
      { name: "description", content: "AgroShield is the Department of Animal Husbandry & Dairying's digital portal for biosecurity, disease alerts, training and compliance — built for farmers across India." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: ShieldCheck, title: "Risk Assessment", desc: "A guided form returns a biosecurity score and the exact actions to take." },
  { icon: Bell, title: "Disease Alerts", desc: "Geo-tagged outbreak notifications from the DoAH&D surveillance network." },
  { icon: GraduationCap, title: "Training", desc: "Multilingual modules on AI, ASF, Newcastle Disease and best practices." },
  { icon: ClipboardList, title: "Compliance Logbook", desc: "Digital records for disinfection, vaccination, mortality and visitors." },
  { icon: Users, title: "Stakeholder Network", desc: "One tap to your vet, lab and District Veterinary Officer." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground surface-grad">
      <header className="px-6 md:px-10 py-5 flex items-center justify-between compact-tap">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-tight">AgroShield</div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">DoAH&D · Govt of India</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
          <Button asChild><Link to="/auth">Register farm</Link></Button>
        </div>
      </header>

      <section className="px-6 md:px-10 pt-12 pb-20 max-w-6xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
          <span className="h-2 w-2 rounded-full bg-success" /> Aligned with OIE / WOAH compartment standards
        </div>
        <h1 className="font-display font-extrabold text-4xl md:text-6xl tracking-tight leading-[1.05] max-w-4xl">
          Protect your livestock.<br />Strengthen India's biosecurity.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          AgroShield gives farmers a single, plain-language portal to assess farm risk, learn safe practices,
          log compliance for disease-free certification, and respond to outbreaks faster.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="gap-2"><Link to="/auth">Get started <ArrowRight className="h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><a href="#features">Explore features</a></Button>
        </div>
      </section>

      <section id="features" className="px-6 md:px-10 py-16 max-w-6xl mx-auto">
        <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Everything a farm needs in one portal</h2>
        <p className="text-muted-foreground max-w-2xl mb-10">Designed for rural accessibility — large tap targets, plain language, and color-coded status that work without reading every word.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-6">
              <div className="h-11 w-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                <f.icon className="h-6 w-6" />
              </div>
              <div className="font-display font-semibold text-lg">{f.title}</div>
              <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t mt-10 px-6 md:px-10 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
        <div>© {new Date().getFullYear()} AgroShield · Department of Animal Husbandry & Dairying</div>
        <div>For demonstration purposes — prototype data shown.</div>
      </footer>
    </div>
  );
}
