import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const { queryText } = await request.json();
  if (!queryText) return NextResponse.json({ error: "Missing queryText" }, { status: 400 });

  await prisma.unresolvedSearch.create({ data: { queryText } });
  return NextResponse.json({ ok: true });
}
