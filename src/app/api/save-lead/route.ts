// src/app/api/save-lead/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db/db";
import { tempLeadsnew } from "@/db/schema";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data.email || !data.user_id) {
      return NextResponse.json(
        { success: false, message: "Missing fields (email or user_id)" },
        { status: 400 }
      );
    }

    await db.insert(tempLeadsnew).values({
      email: data.email,
      user_id: Number(data.user_id),
      status: "pending", // optional default
      created_at: new Date(), // if your schema has it
    });

    return NextResponse.json({ success: true, message: "Lead saved!" });
  } catch (error) {
    console.error("❌ Error saving lead:", error);
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}
