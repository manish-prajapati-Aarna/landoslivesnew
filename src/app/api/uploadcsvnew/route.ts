import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { db } from "@/db/db";
import { tempLeadsnew } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
export const runtime = "nodejs";
interface ParsedLead {
  status: string;
  zoning: string;
  state: string;
  city: string;
  zip: string;
  property_address: string;
  tags: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  // Add more fields if your CSV has them
}
export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get("x-user-id");
    const parsedUserId = Number(userId);

    if (!userId || isNaN(parsedUserId)) {
      return NextResponse.json({ success: false, message: "Unauthorized or invalid user ID" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ success: false, message: "No file uploaded" }, { status: 400 });
    }

    const text = await file.text();
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase().replace(/ /g, "_"),
    });

    if (parsed.errors.length > 0) {
      return NextResponse.json({ success: false, message: `CSV Parse Error: ${parsed.errors[0].message}` }, { status: 400 });
    }
    const rows = parsed.data as ParsedLead[];
   const formatted = rows.map((row) => {
  const normalizedTags = row.tags
    ? row.tags
        .split(/[,;]+/)
        .map((tag: string) => tag.trim())
        .sort()
        .join(',')
    : null;

  return {
    user_id: parsedUserId,
    name: row.name?.trim() || null,
    phone: row.phone?.trim() || null,
    property_address: row.property_address?.trim() || null,
    zip: row.zip?.trim() || null,
    city: row.city?.trim() || null,
    state: row.state?.trim() || null,
    zoning: row.zoning?.trim() || null,
    tags: normalizedTags,
    status: row.status?.trim() || null,
  };
});

    // Filter only valid rows (must have at least name, phone, and address)
    const validRows = formatted.filter(row =>
      row.name && row.phone 
    );
    const chunkSize = 500;
    for (let i = 0; i < validRows.length; i += chunkSize) {
      const chunk = validRows.slice(i, i + chunkSize);
      await db.insert(tempLeadsnew).values(chunk);
    }
    return NextResponse.json({
      success: true,
      totalRows: rows.length,
      validRows: validRows.length,
      inserted: validRows.length,
      skipped: rows.length - validRows.length,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ success: false, message: "Internal server error", details: String(err) }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Step 1: Validate user
    const userId = req.headers.get("x-user-id");
    const parsedUserId = Number(userId);
    if (!userId || isNaN(parsedUserId)) {
      return NextResponse.json(
        { error: "Unauthorized or invalid user ID" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const tags = searchParams.get("tags");
    const state = searchParams.get("state");
    const zoning = searchParams.get("zoning");

    // Step 2: Get latest uploaded_at for this user
    const latestUpload = await db
      .select({ latest: tempLeadsnew.uploaded_at })
      .from(tempLeadsnew)
      .where(eq(tempLeadsnew.user_id, parsedUserId))
      .orderBy(desc(tempLeadsnew.uploaded_at));
      

    const latestUploadedAt = latestUpload[0]?.latest;

    // ✅ Ensure latestUploadedAt is NOT null before using it in eq()
    if (!latestUploadedAt) {
      return NextResponse.json({ datasets: [], count: 0 });
    }

    // Step 3: Build dynamic conditions
    const conditions = [
      eq(tempLeadsnew.user_id, parsedUserId),
      eq(tempLeadsnew.uploaded_at, new Date(latestUploadedAt)),
    ];

if (tags) {
  const normalizedTags = tags
    .split(/[,;]+/)
    .map((tag) => tag.trim())
    .sort()
    .join(',');
  conditions.push(eq(tempLeadsnew.tags, normalizedTags));
}
    if (state) conditions.push(eq(tempLeadsnew.state, state));
    if (zoning) conditions.push(eq(tempLeadsnew.zoning, zoning));

    // Step 4: Fetch filtered data
    const latestDataset = await db
      .select()
      .from(tempLeadsnew)
      .where(and(...conditions));

    return NextResponse.json({
      success: true,
      leads: latestDataset,
      count: latestDataset.length,
    });

  } catch (err) {
    console.error("Error fetching latest dataset:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

