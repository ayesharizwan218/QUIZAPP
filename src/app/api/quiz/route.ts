import { NextResponse } from "next/server";
import { QUESTION_BANK } from "@/lib/questions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export async function GET() {
  const questions = shuffle(QUESTION_BANK).map(({ id, topic, prompt, options }) => ({
    id,
    topic,
    prompt,
    options: shuffle(options),
  }));
  return NextResponse.json({ questions }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || !("answers" in payload)) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const answers = (payload as { answers: unknown }).answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const submitted = answers as Record<string, unknown>;
  const questionIds = QUESTION_BANK.map((question) => question.id);
  if (Object.keys(submitted).length !== questionIds.length || questionIds.some((id) => !(id in submitted))) {
    return NextResponse.json({ error: "The submission does not match this quiz." }, { status: 400 });
  }

  const invalidAnswer = questionIds.some((id) => {
    const answer = submitted[id];
    const question = QUESTION_BANK.find((item) => item.id === id)!;
    return answer !== null && (typeof answer !== "string" || answer.length > 300 || !question.options.includes(answer));
  });
  if (invalidAnswer) return NextResponse.json({ error: "One or more answers are invalid." }, { status: 400 });

  const results = QUESTION_BANK.map((question) => {
    const correctOption = question.options[question.answerIndex];
    const selectedOption = submitted[question.id] as string | null;
    return {
      questionId: question.id,
      selectedOption,
      correctOption,
      correct: selectedOption === correctOption,
      explanation: question.explanation,
    };
  });
  return NextResponse.json({ score: results.filter((result) => result.correct).length, total: results.length, results }, { headers: { "Cache-Control": "no-store" } });
}