import OpenAI from "openai";
import { env } from "../env";
import { TriageZod, type TriageResult } from "./schema";

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

// JSON Schema MUST be an object schema
const TRIAGE_SCHEMA = {
  name: "triage",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["category", "sentiment_score", "urgency", "draft"],
    properties: {
      category: {
        type: "string",
        enum: ["BILLING", "TECHNICAL", "FEATURE_REQUEST"],
      },
      sentiment_score: {
        type: "integer",
        minimum: 1,
        maximum: 10,
      },
      urgency: {
        type: "string",
        enum: ["LOW", "MEDIUM", "HIGH"],
      },
      draft: {
        type: "string",
        minLength: 1,
      },
    },
  },
} as const;

function extractOutputText(resp: any): string {
  if (typeof resp.output_text === "string" && resp.output_text.trim())
    return resp.output_text;
  const parts = resp.output?.flatMap((o: any) => o.content || []) ?? [];
  const text = parts
    .map((p: any) => p.text)
    .filter(Boolean)
    .join("\n");
  return text || "";
}

export async function runTriage(input: {
  subject: string;
  complaint: string;
}): Promise<TriageResult> {
  const prompt = `
You are an AI support triage engine.
Return ONLY valid JSON matching the provided schema.

Ticket:
Subject: ${input.subject}
Complaint: ${input.complaint}
`.trim();

  const resp = await client.responses.create({
    model: env.OPENAI_MODEL,
    input: prompt,
    text: {
      format: {
        type: "json_schema",
        name: TRIAGE_SCHEMA.name,
        schema: TRIAGE_SCHEMA.schema,
      } as any,
    },
  });

  const rawText = extractOutputText(resp);
  if (!rawText) throw new Error("Empty model output");

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(`Model returned non-JSON: ${rawText.slice(0, 200)}`);
  }

  const validated = TriageZod.safeParse(parsed);
  if (!validated.success) {
    throw new Error(`AI output failed validation: ${validated.error.message}`);
  }

  return validated.data;
}
