import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { key } = await request.json();
  if (key === process.env.ADMIN_API_KEY) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
