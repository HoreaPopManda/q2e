import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const searches = await prisma.unresolvedSearch.findMany({
    orderBy: { timestamp: "desc" },
  });
  return NextResponse.json(searches);
}
