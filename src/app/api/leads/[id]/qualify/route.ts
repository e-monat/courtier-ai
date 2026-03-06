import { NextResponse } from "next/server";
import { z } from "zod";
import { qualifyLeadMessage } from "@/lib/ai/qualify-lead";
import { scoreLead } from "@/lib/ai/score-lead";
import { createClient } from "@/lib/supabase/server";

const paramsSchema = z.object({
  id: z.uuid(),
});

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const parsedParams = paramsSchema.safeParse(params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid lead id" }, { status: 400 });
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

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id, org_id, message, language")
    .eq("id", parsedParams.data.id)
    .eq("org_id", profile.org_id)
    .single();

  if (leadError || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const qualification = await qualifyLeadMessage({
    message: lead.message,
    language: lead.language,
  });

  if (!qualification) {
    return NextResponse.json(
      {
        error:
          "Lead qualification failed. Verify OPENAI_API_KEY, model access, and billing.",
      },
      { status: 502 }
    );
  }

  const score = scoreLead({
    timelineDays: qualification.timelineDays,
    preApproved: qualification.preapproval,
  });

  const { data: updatedLead, error: updateError } = await supabase
    .from("leads")
    .update({
      status: "qualified",
      score,
      lead_type: qualification.leadType,
      budget_min: qualification.budgetMin,
      budget_max: qualification.budgetMax,
      target_area: qualification.area,
      timeline_days: qualification.timelineDays,
      pre_approved: qualification.preapproval,
      ai_summary: qualification.summary || null,
      ai_payload: {
        qualification: qualification.raw,
        qualified_at: new Date().toISOString(),
      },
    })
    .eq("id", lead.id)
    .eq("org_id", profile.org_id)
    .select(
      "id, status, score, lead_type, budget_min, budget_max, target_area, timeline_days, pre_approved, ai_summary, updated_at"
    )
    .single();

  if (updateError || !updatedLead) {
    return NextResponse.json(
      { error: updateError?.message ?? "Unable to update lead" },
      { status: 500 }
    );
  }

  return NextResponse.json({ lead: updatedLead }, { status: 200 });
}
