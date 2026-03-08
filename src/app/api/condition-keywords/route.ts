import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const term = request.nextUrl.searchParams.get("term");
  if (!term) return NextResponse.json([]);

  const keywords = await prisma.conditionKeyword.findMany({
    where: { term: { equals: term, mode: "insensitive" } },
    take: 1,
  });
  return NextResponse.json(keywords);
}
