import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// ============ Profile ============
export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

const profileSchema = z.object({
  farmer_name: z.string().trim().min(1).max(120),
  farm_name: z.string().trim().min(1).max(120),
  district: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  farm_type: z.string().min(1).max(60),
  flock_size: z.number().int().min(0).max(1000000),
  phone: z.string().trim().min(6).max(20),
  language: z.string().min(2).max(5),
});

export const upsertProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof profileSchema>) => profileSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ ...data, onboarded: true })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ Records ============
export const listRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("records")
      .select("*")
      .order("entry_date", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const recordSchema = z.object({
  entry_type: z.enum(["disinfection", "vaccination", "mortality", "visitor"]),
  entry_date: z.string().min(10),
  notes: z.string().trim().max(500).optional().default(""),
});

export const addRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof recordSchema>) => recordSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("records")
      .insert({ ...data, user_id: context.userId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("records").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ Risk ============
const riskSaveSchema = z.object({
  score: z.number().int().min(0).max(100),
  level: z.enum(["low", "medium", "high"]),
  inputs: z.record(z.string(), z.any()),
  recommendations: z.array(z.string()),
});

export const saveRiskAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof riskSaveSchema>) => riskSaveSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("risk_assessments")
      .insert({ ...data, user_id: context.userId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getLatestRisk = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("risk_assessments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

// ============ Training ============
export const listTrainingProgress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("training_progress").select("*");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const trainSchema = z.object({
  module_id: z.string().min(1).max(80),
  progress: z.number().int().min(0).max(100),
});

export const updateTrainingProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof trainSchema>) => trainSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("training_progress")
      .upsert(
        { user_id: context.userId, module_id: data.module_id, progress: data.progress, completed: data.progress >= 100 },
        { onConflict: "user_id,module_id" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ Alerts ============
export const listAcknowledgements = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("alert_acknowledgements").select("alert_id");
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => r.alert_id);
  });

export const acknowledgeAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { alert_id: string }) => z.object({ alert_id: z.string().min(1).max(80) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("alert_acknowledgements")
      .upsert(
        { user_id: context.userId, alert_id: data.alert_id },
        { onConflict: "user_id,alert_id" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });
