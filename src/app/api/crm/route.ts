// app/api/crm/route.ts

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";
import { leads } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID missing" }, { status: 400 });
    }

    const result = await db
      .select()
      .from(leads)
      .where(eq(leads.user_id, Number(userId)))
      .limit(10);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
