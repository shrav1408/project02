import { corsHeaders } from "../_shared/cors.ts";

const LLM_ENDPOINT =
  "https://api.openai.com/v1/chat/completions";
const BRIEF_SECTIONS = [
  "Project Overview",
  "Problem Statement",
  "Project Objectives",
  "Target Audience",
  "Project Scope",
  "Functional Requirements",
  "Non-functional Requirements",
  "Main Features",
  "Suggested Technology Stack",
  "Expected Outcomes",
] as const;

type BriefSections = Record<string, string>;

interface RequirementInput {
  name: string;
  description: string;
  category: string;
  objectives: string;
  targetAudience: string;
  features: string;
  functionalRequirements: string;
  nonFunctionalRequirements: string;
  techStack: string;
  timeline: string;
  additionalInfo: string;
}

const MAX_LEN = 4000;

function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, MAX_LEN);
}

function validate(body: Record<string, unknown>): {
  ok: boolean;
  error?: string;
  input?: RequirementInput;
} {
  const input: RequirementInput = {
    name: clean(body.name),
    description: clean(body.description),
    category: clean(body.category),
    objectives: clean(body.objectives),
    targetAudience: clean(body.targetAudience),
    features: clean(body.features),
    functionalRequirements: clean(body.functionalRequirements),
    nonFunctionalRequirements: clean(body.nonFunctionalRequirements),
    techStack: clean(body.techStack),
    timeline: clean(body.timeline),
    additionalInfo: clean(body.additionalInfo),
  };
  if (!input.name || input.name.length < 3) {
    return { ok: false, error: "Project name must be at least 3 characters." };
  }
  if (input.name.length > 120) {
    return { ok: false, error: "Project name must be at most 120 characters." };
  }
  if (!input.description || input.description.length < 20) {
    return {
      ok: false,
      error: "Project description must be at least 20 characters.",
    };
  }
  if (!input.category) {
    return { ok: false, error: "Please choose a project category." };
  }
  return { ok: true, input };
}

function notProvided(label: string) {
  return `Not Provided. (${label} was not specified in the submitted requirements.)`;
}

// Deterministic brief built strictly from the user's own input. Any field the
// user left blank is marked "Not Provided" — nothing is invented.
function generateDemoBrief(input: RequirementInput): string {
  const bullets = (text: string, label: string) => {
    if (!text) return `Not Provided`;
    return text
      .split(/\n|;|,(?![^(]*\))/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => `- ${s}`)
      .join("\n");
  };

  const overview = input.objectives
    ? `${input.name} is a ${input.category.toLowerCase()} project. ${input.objectives.replace(/\n+/g, " ")}`
    : `${input.name} is a ${input.category.toLowerCase()} project described as: ${input.description}`;

  return [
    `# Project Overview\n${overview}`,
    `# Problem Statement\nNot Provided. (A formal problem statement was not specified in the submitted requirements.)`,
    `# Project Objectives\n${bullets(input.objectives, "No objectives were provided")}`,
    `# Target Audience\n${input.targetAudience || "Not Provided"}`,
    `# Project Scope\n${input.features ? `The initial scope includes: ${input.features.replace(/\n+/g, ", ")}.` : "Not Provided. (The scope was not specified in the submitted requirements.)"}`,
    `# Functional Requirements\n${bullets(input.functionalRequirements || input.features, "No functional requirements were provided")}`,
    `# Non-functional Requirements\n${bullets(input.nonFunctionalRequirements, "No non-functional requirements were provided")}`,
    `# Main Features\n${bullets(input.features, "No features were provided")}`,
    `# Suggested Technology Stack\n${input.techStack || "Not Provided"}`,
    `# Expected Outcomes\n${input.timeline ? `Delivered within the expected timeline of ${input.timeline}.` : "Not Provided. (Expected outcomes and timeline were not specified.)"}${
      input.additionalInfo ? `\nAdditional notes from the client: ${input.additionalInfo}` : ""
    }`,
  ].join("\n\n");
}

function parseBrief(text: string): BriefSections {
  const sections: BriefSections = {};
  const normalized = text.replace(/\r\n/g, "\n").replace(/^#+\s*/gm, "");
  const re = /^([A-Z][A-Za-z0-9 \-/&()]+):\s*$/gm;
  const matches: { title: string; index: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(normalized)) !== null) {
    matches.push({ title: m[1].trim(), index: m.index, end: m.index + m[0].length });
  }
  for (let i = 0; i < matches.length; i++) {
    const body = normalized.slice(matches[i].end, matches[i + 1]?.index ?? undefined);
    sections[matches[i].title] = body.trim();
  }
  // Fallback: if the model didn't use "Title:" lines, split on known section names.
  if (Object.keys(sections).length < 3) {
    const fallback: BriefSections = {};
    let rest = normalized;
    for (let i = 0; i < BRIEF_SECTIONS.length; i++) {
      const title = BRIEF_SECTIONS[i];
      const next = BRIEF_SECTIONS[i + 1];
      const start = rest.indexOf(title);
      if (start === -1) continue;
      const startIdx = start + title.length;
      const nextTitle = next ? rest.indexOf(next, startIdx) : rest.length;
      fallback[title] = rest
        .slice(startIdx, nextTitle === -1 ? rest.length : nextTitle)
        .replace(/^:\s*/m, "")
        .trim();
    }
    return Object.keys(fallback).length ? fallback : { "Project Brief": normalized.trim() };
  }
  return sections;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify the caller's JWT so only signed-in users can generate briefs.
    const authRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: authHeader, apikey: anonKey },
    });
    if (!authRes.ok) {
      return new Response(JSON.stringify({ error: "Unauthorized. Please sign in to generate briefs." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request body." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const validation = validate(body);
    if (!validation.ok) {
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 422,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("LLM_API_KEY");
    const model = Deno.env.get("LLM_MODEL") || "gpt-4o-mini";

    if (apiKey) {
      const prompt = `You are a senior business analyst. Generate a professional project brief from the requirements below.

Rules:
- Use ONLY the information provided. Do NOT invent, assume, or fill in missing details.
- For every section with no relevant information provided, write exactly: "Not Provided"
- Structure the response with these exact section titles on their own lines, each followed by a colon:
${BRIEF_SECTIONS.map((s) => `${s}:`).join("\n")}

Project requirements:
Project name: ${validation.input!.name}
Category: ${validation.input!.category}
Description: ${validation.input!.description}
Objectives: ${validation.input!.objectives || "(not provided)"}
Target audience: ${validation.input!.targetAudience || "(not provided)"}
Required features: ${validation.input!.features || "(not provided)"}
Functional requirements: ${validation.input!.functionalRequirements || "(not provided)"}
Non-functional requirements: ${validation.input!.nonFunctionalRequirements || "(not provided)"}
Preferred technology stack: ${validation.input!.techStack || "(not provided)"}
Expected timeline: ${validation.input!.timeline || "(not provided)"}
Additional information: ${validation.input!.additionalInfo || "(not provided)"}`;

      const llmRes = await fetch(LLM_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: "You are a precise business analyst. Never invent information." },
            { role: "user", content: prompt },
          ],
          temperature: 0.3,
        }),
      });

      if (llmRes.ok) {
        const data = await llmRes.json();
        const text: string | undefined = data?.choices?.[0]?.message?.content;
        if (text) {
          return new Response(
            JSON.stringify({ mode: "ai", sections: parseBrief(text) }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
      }
      // Fall through to demo mode if the LLM call fails — the UI labels it clearly.
    }

    return new Response(
      JSON.stringify({
        mode: "demo",
        sections: { "Project Brief": generateDemoBrief(input) },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (_err) {
    return new Response(
      JSON.stringify({ error: "Something went wrong while generating the brief. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
