import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";
import { leads } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // destructure safely
    const { first_name, phone1, city, service, email1 } = body;

    // ✅ Insert into MySQL
    await db.insert(leads).values({
      first_name,
      phone1,
      city,
      service,
      email1,
    });

    return NextResponse.json({ success: true, message: "Lead saved" });
  } catch (error) {
    console.error("❌ DB Insert Error:", error);
    return NextResponse.json({ success: false, error: "Failed to save lead" }, { status: 500 });
  }
}
