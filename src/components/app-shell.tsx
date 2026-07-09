import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ShieldCheck,
  GraduationCap,
  ClipboardList,
  Bell,
  Users,
  LogOut,
  Sprout,
  Languages,
  Menu,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGES } from "@/lib/seed";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/risk", label: "Risk Assessment", icon: ShieldCheck },
  { to: "/training", label: "Training", icon: GraduationCap },
  { to: "/records", label: "Records", icon: ClipboardList },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/network", label: "Network", icon: Users },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const [lang, setLang] = useState("en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <BrandBlock />
        <NavList path={path} />
        <FooterBlock email={email} onSignOut={signOut} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-sidebar text-sidebar-foreground flex flex-col">
            <BrandBlock />
            <NavList path={path} onItemClick={() => setMobileOpen(false)} />
            <FooterBlock email={email} onSignOut={signOut} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 md:px-6 border-b bg-card/60 backdrop-blur flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
            <div className="font-display font-semibold truncate">
              {NAV.find((n) => path.startsWith(n.to))?.label ?? "AgroShield"}
            </div>
          </div>
          <div className="flex items-center gap-2 compact-tap">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 h-9">
                  <Languages className="h-4 w-4" />
                  <span className="hidden sm:inline">{LANGUAGES.find((l) => l.code === lang)?.label}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Language</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LANGUAGES.map((l) => (
                  <DropdownMenuItem key={l.code} onSelect={() => { setLang(l.code); toast.info(`Language: ${l.label} (UI stub)`); }}>
                    {l.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 surface-grad">{children}</main>
        {/* Mobile bottom nav */}
        <nav className="md:hidden sticky bottom-0 z-30 bg-sidebar text-sidebar-foreground border-t border-sidebar-border grid grid-cols-6 compact-tap">
          {NAV.map((item) => {
            const active = path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className={cn("flex flex-col items-center justify-center py-2 text-[10px] gap-0.5", active ? "text-sidebar-primary" : "opacity-80")}>
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-[60px]">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function BrandBlock() {
  return (
    <div className="px-5 py-5 border-b border-sidebar-border flex items-center gap-2">
      <div className="h-9 w-9 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center">
        <Sprout className="h-5 w-5" />
      </div>
      <div>
        <div className="font-display font-bold text-lg leading-tight">AgroShield</div>
        <div className="text-[11px] uppercase tracking-wider opacity-70">DoAH&D Portal</div>
      </div>
    </div>
  );
}

function NavList({ path, onItemClick }: { path: string; onItemClick?: () => void }) {
  return (
    <nav className="flex-1 p-3 space-y-1 compact-tap">
      {NAV.map((item) => {
        const active = path.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function FooterBlock({ email, onSignOut }: { email: string | null; onSignOut: () => void }) {
  return (
    <div className="p-3 border-t border-sidebar-border compact-tap">
      <div className="text-xs opacity-70 px-2 pb-2 truncate">{email ?? "Signed in"}</div>
      <Button variant="ghost" className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent" onClick={onSignOut}>
        <LogOut className="h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}
