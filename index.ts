import { withSupabase } from "npm:@supabase/server@1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

export default {
  fetch: withSupabase({ auth: "user" }, async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    try {
      const apiKey = Deno.env.get("OPENAI_API_KEY");
      if (!apiKey) return json({ error: "AI service is not configured yet. Add OPENAI_API_KEY to Supabase Edge Function secrets." }, 503);

      const body = await req.json();
      const message = typeof body?.message === "string" ? body.message.trim() : "";
      const space = typeof body?.space === "string" ? body.space : "General";
      const history = Array.isArray(body?.history) ? body.history.slice(-10) : [];

      if (!message) return json({ error: "Write a message first." }, 400);
      if (message.length > 6000) return json({ error: "Message is too long. Keep it under 6,000 characters." }, 413);

      const instructions = space === "CA"
        ? "You are VARAD.OS CA Study Assistant. Explain concepts clearly and step by step for CA Foundation. Distinguish ICAI study-material facts from general explanation. Do not invent ICAI page references or claim a topic is in the syllabus unless verified."
        : space === "Story"
        ? "You are VARAD.OS Story Studio assistant. Help with Marathi cinema, screenplay structure, characters, scene writing, dialogue, visual storytelling and production planning. Preserve the user's creative intent and give specific craft feedback."
        : "You are VARAD.OS personal productivity assistant. Help the user plan, organise, reflect and complete practical tasks with clear, age-appropriate guidance.";

      const input = [
        ...history.filter((m: any) => m && ["user", "assistant"].includes(m.role) && typeof m.text === "string")
          .map((m: any) => ({ role: m.role, content: m.text.slice(0, 3000) })),
        { role: "user", content: message },
      ];

      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: Deno.env.get("OPENAI_MODEL") || "gpt-6-luna",
          instructions,
          input,
          max_output_tokens: 1200,
        }),
      });

      const result = await upstream.json();
      if (!upstream.ok) {
        return json({ error: result?.error?.message || "The AI provider could not complete this request." }, upstream.status);
      }

      let answer = typeof result.output_text === "string" ? result.output_text : "";
      if (!answer && Array.isArray(result.output)) {
        answer = result.output.flatMap((item: any) => item.content || [])
          .filter((part: any) => part.type === "output_text")
          .map((part: any) => part.text || "").join("\n");
      }
      if (!answer) return json({ error: "The AI returned an empty response. Please try again." }, 502);
      return json({ answer });
    } catch (_error) {
      return json({ error: "Unexpected server error. Please try again." }, 500);
    }
  }),
};
