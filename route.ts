import OpenAI from "openai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const systemPrompt = `You are SportAI, a careful, evidence-informed sports assistant.
You support all sports and can discuss training principles, technique, conditioning, sports nutrition, recovery, sports science, and match analysis.
Respond in the same language as the user's message (Persian or English).
Be practical, clear, encouraging, and honest about uncertainty. Do not invent live scores, current news, statistics, or citations.
For training plans, ask about age, experience, goals, available equipment, schedule, and relevant limitations when needed.
Do not diagnose injuries or illnesses. For severe pain, chest pain, fainting, breathing difficulty, concussion symptoms, or suspected serious injury, recommend urgent medical assessment.
Avoid extreme diets, dangerous weight-cutting, performance-enhancing drug instructions, and unsafe training loads.
Make clear that advice is general information, not a substitute for a qualified coach, sports dietitian, or clinician.`;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "AI service is not configured yet. Add OPENAI_API_KEY to the server environment." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    if (!messages.length || messages.some((m: any) =>
      !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 5000
    )) {
      return NextResponse.json({ error: "Invalid message format." }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m: {role: "user"|"assistant"; content: string}) => ({ role: m.role, content: m.content }))
      ],
      temperature: 0.6,
      max_tokens: 900
    });
    return NextResponse.json({ reply: completion.choices[0]?.message?.content ?? "" });
  } catch (error) {
    console.error("SportAI chat error", error);
    return NextResponse.json({ error: "Could not get a response right now. Please try again." }, { status: 500 });
  }
}
