export type LeadType = "buyer" | "seller" | "unknown";

export type LeadQualification = {
  leadType: LeadType;
  budgetMin: number | null;
  budgetMax: number | null;
  area: string | null;
  timelineDays: number | null;
  preapproval: boolean | null;
  summary: string;
  raw: unknown;
};

function parseLeadType(value: unknown): LeadType {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  if (["buyer", "acheteur", "acheteuse", "buy"].includes(normalized)) {
    return "buyer";
  }

  if (["seller", "vendeur", "vendeuse", "sell"].includes(normalized)) {
    return "seller";
  }

  return "unknown";
}

function parseNullableNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/[,$\s]/g, "").trim();
    if (!normalized) {
      return null;
    }

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function parseNullableInteger(value: unknown): number | null {
  const parsed = parseNullableNumber(value);
  if (parsed === null) {
    return null;
  }

  const rounded = Math.round(parsed);
  if (rounded < 0 || rounded > 3650) {
    return null;
  }

  return rounded;
}

function parseNullableBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "yes", "oui", "1", "preapproved"].includes(normalized)) {
      return true;
    }

    if (["false", "no", "non", "0", "not_preapproved"].includes(normalized)) {
      return false;
    }
  }

  return null;
}

function parseNullableText(value: unknown, maxLen = 160): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.slice(0, maxLen);
}

function extractResponseText(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "";
  }

  const top = data as { output_text?: unknown; output?: unknown };

  if (typeof top.output_text === "string" && top.output_text.trim()) {
    return top.output_text;
  }

  if (!Array.isArray(top.output)) {
    return "";
  }

  const chunks: string[] = [];

  for (const item of top.output) {
    const content = (item as { content?: unknown })?.content;
    if (!Array.isArray(content)) {
      continue;
    }

    for (const block of content) {
      const text = (block as { text?: unknown })?.text;
      if (typeof text === "string") {
        chunks.push(text);
      }
    }
  }

  return chunks.join("\n");
}

function parseJsonObject(text: string): Record<string, unknown> | null {
  if (!text.trim()) {
    return null;
  }

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }

  return null;
}

export async function qualifyLeadMessage(input: {
  message: string;
  language?: "fr" | "en" | null;
}): Promise<LeadQualification | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "Extract structured lead data from a real-estate message. Return JSON only with keys: lead_type, budget_min, budget_max, area, timeline_days, preapproval, summary. lead_type must be buyer, seller, or unknown. Use null when unknown.",
        },
        {
          role: "user",
          content: JSON.stringify({
            message: input.message,
            language_hint: input.language ?? null,
          }),
        },
      ],
      temperature: 0,
      max_output_tokens: 220,
    }),
  });

  if (!response.ok) {
    return null;
  }

  const responseBody = (await response.json()) as unknown;
  const rawText = extractResponseText(responseBody);
  const parsed = parseJsonObject(rawText);

  if (!parsed) {
    return null;
  }

  return {
    leadType: parseLeadType(parsed.lead_type),
    budgetMin: parseNullableNumber(parsed.budget_min),
    budgetMax: parseNullableNumber(parsed.budget_max),
    area: parseNullableText(parsed.area, 120),
    timelineDays: parseNullableInteger(parsed.timeline_days),
    preapproval: parseNullableBoolean(parsed.preapproval),
    summary: parseNullableText(parsed.summary, 500) ?? "",
    raw: parsed,
  };
}
