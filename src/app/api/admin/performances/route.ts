import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const { hospitalId, categoryId, score, reasoning } = await request.json();
  const performance = await prisma.hospitalCategoryPerformance.upsert({
    where: { hospitalId_categoryId: { hospitalId, categoryId } },
    update: { score, reasoning: reasoning ?? "" },
    create: { hospitalId, categoryId, score, reasoning: reasoning ?? "" },
  });
  return NextResponse.json(performance);
}

export async function GET(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const performances = await prisma.hospitalCategoryPerformance.findMany();
  return NextResponse.json(performances);
}
