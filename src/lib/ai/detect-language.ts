export type LeadLanguage = "fr" | "en";

function normalizeLanguage(value: string): LeadLanguage | null {
  const lower = value.trim().toLowerCase();

  if (
    lower === "fr" ||
    lower === "french" ||
    lower === "francais" ||
    lower === "francais"
  ) {
    return "fr";
  }

  if (lower === "en" || lower === "english" || lower === "anglais") {
    return "en";
  }

  return null;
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

export async function detectLeadLanguage(message: string): Promise<LeadLanguage | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  try {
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
              "Return only one token: fr or en. Detect the language used in the user message.",
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0,
        max_output_tokens: 5,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as unknown;
    const outputText = extractResponseText(data);
    return normalizeLanguage(outputText);
  } catch {
    return null;
  }
}
