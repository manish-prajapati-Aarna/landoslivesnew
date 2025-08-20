import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";
import { tempLeadsnew } from "@/db/schema";
import { eq } from "drizzle-orm";

// ✅ Correct signature for dynamic routes
export async function GET(
  request: NextRequest,
 { params }: { params: Promise<{ id: string }> }
) {
  try {
    const datasetId = Number(( await params).id); // ✅ safe to use now

    if (!datasetId || isNaN(datasetId)) {
      return NextResponse.json(
        { success: false, message: "Invalid dataset ID" },
        { status: 400 }
      );
    }

    const leads = await db
      .select()
      .from(tempLeadsnew)
      .where(eq(tempLeadsnew.datasetId, datasetId));

    return NextResponse.json({
      success: true,
      data: leads,
    });
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

