import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const { id } = await params;
  await prisma.unresolvedSearch.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
