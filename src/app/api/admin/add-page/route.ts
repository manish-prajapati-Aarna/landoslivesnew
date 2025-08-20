// POST: /api/admin/add-page
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";
import { facebookPages } from "@/db/schema";

export async function POST(req: NextRequest) {
  const { userId, pageId, accessToken } = await req.json();

  await db.insert(facebookPages).values({
    userId,
    pageId,
    accessToken,
  });

  return NextResponse.json({ message: "Page saved" });
}
