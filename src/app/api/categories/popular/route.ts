import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.treatmentCategory.findMany({
    where: { showOnHomepage: true },
    orderBy: { clickCount: "desc" },
  });
  return NextResponse.json(categories);
}
