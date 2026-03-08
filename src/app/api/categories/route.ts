import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name");
  const categories = await prisma.treatmentCategory.findMany({
    where: name ? { name } : undefined,
    orderBy: { name: "asc" },
  });
  return NextResponse.json(categories);
}
