import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const keywords = await prisma.conditionKeyword.findMany({ orderBy: { term: "asc" } });
  return NextResponse.json(keywords);
}

export async function POST(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const { term, categoryId } = await request.json();
  const keyword = await prisma.conditionKeyword.create({ data: { term, categoryId } });
  return NextResponse.json(keyword, { status: 201 });
}
