import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const categoryId = request.nextUrl.searchParams.get("categoryId");
  if (!categoryId) return NextResponse.json([]);

  const performances = await prisma.hospitalCategoryPerformance.findMany({
    where: { categoryId },
  });
  return NextResponse.json(performances);
}
