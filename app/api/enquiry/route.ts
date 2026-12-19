import { NextResponse } from "next/server";

// Intentionally disabled in the preview: no customer information is stored or transmitted.
export async function POST() {
  return NextResponse.json(
    { error: "Enquiry submission is not enabled on this preview. Please contact the company by phone or WhatsApp." },
    { status: 503 }
  );
}
