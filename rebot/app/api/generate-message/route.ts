import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildMessagePrompt } from "@/lib/prompts";
import type { ChurnStage } from "@/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  const { name, favorite_menu, days_since_visit, churn_stage } = await req.json() as {
    name: string;
    favorite_menu: string | null;
    days_since_visit: number;
    churn_stage: ChurnStage;
  };

  const prompt = buildMessagePrompt({ name, favorite_menu, days_since_visit, churn_stage });

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "AI 응답 파싱 실패" }, { status: 500 });
  }

  const parsed = JSON.parse(jsonMatch[0]);
  return NextResponse.json(parsed);
}
