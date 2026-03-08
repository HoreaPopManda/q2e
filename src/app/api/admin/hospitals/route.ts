import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const hospitals = await prisma.hospital.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(hospitals);
}

export async function POST(request: NextRequest) {
  const err = requireAdminAuth(request);
  if (err) return err;

  const data = await request.json();
  const hospital = await prisma.hospital.create({ data });
  return NextResponse.json(hospital, { status: 201 });
}
