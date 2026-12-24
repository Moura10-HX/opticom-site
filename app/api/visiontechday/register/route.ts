import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Registration is deliberately closed until the 2027 edition is confirmed.
// Do not accept or forward attendee data to the previous edition's webhook.
export function POST() {
  return NextResponse.json(
    {
      success: false,
      message: "As inscrições para o Vision Tech Day 2027 ainda não estão abertas.",
    },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
