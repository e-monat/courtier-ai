import { NextResponse } from "next/server";
import { z } from "zod";
import { detectLeadLanguage } from "@/lib/ai/detect-language";
import { qualifyLeadMessage } from "@/lib/ai/qualify-lead";
import { scoreLead } from "@/lib/ai/score-lead";
import { createClient } from "@/lib/supabase/server";

const leadPayloadSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(6).max(40).optional(),
  message: z.string().trim().min(1).max(4000),
  source: z.enum(["form", "api", "email", "sms", "instagram"]).default("form"),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = leadPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid payload",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (profileError || !profile?.org_id) {
    return NextResponse.json(
      { error: "Unable to resolve organization for current user." },
      { status: 403 }
    );
  }

  const payload = parsed.data;
  const language = await detectLeadLanguage(payload.message);
  const qualification = await qualifyLeadMessage({
    message: payload.message,
    language,
  });

  const score = qualification
    ? scoreLead({
        timelineDays: qualification.timelineDays,
        preApproved: qualification.preapproval,
      })
    : "cold";

  const insertData = {
    org_id: profile.org_id,
    status: qualification ? "qualified" : "new",
    score,
    full_name: payload.fullName ?? null,
    email: payload.email ?? null,
    phone: payload.phone ?? null,
    message: payload.message,
    source: payload.source,
    language,
    lead_type: qualification?.leadType ?? null,
    budget_min: qualification?.budgetMin ?? null,
    budget_max: qualification?.budgetMax ?? null,
    target_area: qualification?.area ?? null,
    timeline_days: qualification?.timelineDays ?? null,
    pre_approved: qualification?.preapproval ?? false,
    ai_summary: qualification?.summary || null,
    ai_payload: qualification
      ? {
          qualification: qualification.raw,
          qualified_at: new Date().toISOString(),
        }
      : {},
    metadata: {
      raw_message: payload.message,
      captured_by_user_id: user.id,
      captured_at: new Date().toISOString(),
    },
  };

  const { data, error } = await supabase
    .from("leads")
    .insert(insertData)
    .select("id, org_id, status, score, created_at")
    .single();

  if (error) {
    const status = error.code === "23505" ? 409 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }

  return NextResponse.json({ lead: data }, { status: 201 });
}
