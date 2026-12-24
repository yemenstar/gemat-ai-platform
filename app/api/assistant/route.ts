import { NextResponse } from "next/server";
import { answer } from "../../../lib/assistant";
// Scripted answers only. The message is not logged, stored or forwarded.
export async function POST(request: Request) {
  let body: { message?: unknown; language?: unknown } | null = null;
  try { body = await request.json(); } catch { /* handled below */ }
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 200) return NextResponse.json({ error: "message must be 1 to 200 characters" }, { status: 400 });
  return NextResponse.json(answer(message, body?.language === "en" ? "en" : "ar"), { headers: { "Cache-Control": "no-store" } });
}
