import { NextResponse } from "next/server";
import { z } from "zod";
import { detectLeadLanguage } from "@/lib/ai/detect-language";
import { qualifyLeadMessage } from "@/lib/ai/qualify-lead";
import { scoreLead } from "@/lib/ai/score-lead";
import { createClient } from "@/lib/supabase/server";

const publicLeadPayloadSchema = z.object({
  orgPublicKey: z.uuid(),
  fullName: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(6).max(40).optional(),
  message: z.string().trim().min(1).max(4000),
  source: z.enum(["form", "api", "email", "sms", "instagram"]).default("form"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = publicLeadPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid payload",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();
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

  const { data, error } = await supabase.rpc("create_public_lead", {
    p_public_lead_key: payload.orgPublicKey,
    p_full_name: payload.fullName ?? null,
    p_email: payload.email ?? null,
    p_phone: payload.phone ?? null,
    p_message: payload.message,
    p_source: payload.source,
    p_language: language,
    p_status: qualification ? "qualified" : "new",
    p_score: score,
    p_lead_type: qualification?.leadType ?? null,
    p_budget_min: qualification?.budgetMin ?? null,
    p_budget_max: qualification?.budgetMax ?? null,
    p_target_area: qualification?.area ?? null,
    p_timeline_days: qualification?.timelineDays ?? null,
    p_pre_approved: qualification?.preapproval ?? false,
    p_ai_summary: qualification?.summary || null,
    p_ai_payload: qualification
      ? {
          qualification: qualification.raw,
          qualified_at: new Date().toISOString(),
        }
      : {},
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    {
      lead: {
        id: data.id,
        status: data.status,
        score: data.score,
        created_at: data.created_at,
      },
    },
    { status: 201 }
  );
}
