import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const { id } = await params;
  const data = await request.json();
  const category = await prisma.treatmentCategory.update({ where: { id }, data });
  return NextResponse.json(category);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const { id } = await params;
  await prisma.treatmentCategory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
