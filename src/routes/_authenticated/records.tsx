import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listRecords, addRecord, deleteRecord } from "@/lib/app.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type EntryType = "disinfection" | "vaccination" | "mortality" | "visitor";

export const Route = createFileRoute("/_authenticated/records")({
  head: () => ({ meta: [{ title: "Records · AgroShield" }] }),
  component: RecordsPage,
});

const TABS: { value: EntryType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "disinfection", label: "Disinfection" },
  { value: "vaccination", label: "Vaccination" },
  { value: "mortality", label: "Mortality" },
  { value: "visitor", label: "Visitor" },
];

function RecordsPage() {
  const fetchRecords = useServerFn(listRecords);
  const addRec = useServerFn(addRecord);
  const delRec = useServerFn(deleteRecord);
  const qc = useQueryClient();
  const { data: records } = useQuery({ queryKey: ["records"], queryFn: () => fetchRecords() });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ entry_type: EntryType; entry_date: string; notes: string }>({
    entry_type: "disinfection",
    entry_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await addRec({ data: form });
      qc.invalidateQueries({ queryKey: ["records"] });
      setOpen(false);
      setForm({ entry_type: "disinfection", entry_date: new Date().toISOString().slice(0, 10), notes: "" });
      toast.success("Entry added");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function remove(id: string) {
    try {
      await delRec({ data: { id } });
      qc.invalidateQueries({ queryKey: ["records"] });
      toast.success("Entry removed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  const filtered = (type: string) => (type === "all" ? records ?? [] : (records ?? []).filter((r) => r.entry_type === type));

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold">Compliance logbook</h1>
          <p className="text-muted-foreground">Digital records foundation for disease-free compartment certification (OIE/WOAH).</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Add entry</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New log entry</DialogTitle></DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label>Entry type</Label>
                <Select value={form.entry_type} onValueChange={(v) => setForm({ ...form, entry_type: v as EntryType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disinfection">Disinfection</SelectItem>
                    <SelectItem value="vaccination">Vaccination</SelectItem>
                    <SelectItem value="mortality">Mortality</SelectItem>
                    <SelectItem value="visitor">Visitor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" required value={form.entry_date} onChange={(e) => setForm({ ...form, entry_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea rows={3} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What did you do? Who visited? Cause of death?" />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full">Save entry</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Summary</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {(["disinfection","vaccination","mortality","visitor"] as EntryType[]).map((t) => (
            <div key={t} className="rounded-lg border bg-muted/30 p-3">
              <div className="text-2xl font-display font-bold">{(records ?? []).filter((r) => r.entry_type === t).length}</div>
              <div className="text-xs text-muted-foreground capitalize">{t}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <TabsList className="flex-wrap h-auto">
          {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="space-y-2 mt-4">
            {filtered(t.value).length === 0 ? (
              <p className="text-muted-foreground text-sm py-6 text-center">No entries yet. Add one to start your logbook.</p>
            ) : filtered(t.value).map((r) => (
              <div key={r.id} className="rounded-lg border bg-card p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium capitalize">{r.entry_type}</span>
                    <span className="text-xs text-muted-foreground">{format(new Date(r.entry_date), "dd MMM yyyy")}</span>
                  </div>
                  {r.notes && <div className="text-sm text-muted-foreground mt-1">{r.notes}</div>}
                </div>
                <Button variant="ghost" size="icon" onClick={() => remove(r.id)} aria-label="Delete entry"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
