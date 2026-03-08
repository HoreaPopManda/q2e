import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const categories = await prisma.treatmentCategory.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const data = await request.json();
  const category = await prisma.treatmentCategory.upsert({
    where: { id: data.id },
    update: data,
    create: data,
  });
  return NextResponse.json(category, { status: 201 });
}
