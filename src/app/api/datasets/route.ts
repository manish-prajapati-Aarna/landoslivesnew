// src/app/api/datasets/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";
import { datasets, tempLeadsnew } from "@/db/schema";
import { and, inArray, eq, like, sql } from "drizzle-orm";

interface Lead {
  id?: string | number;      // temp id from client
  email: string;             // required field
  user_id?: number;
  created_at?: Date;
}

interface Dataset {
  name: string;
  total_leads: number;
  lead_ids: (string | number)[];
}

export async function POST(req: NextRequest) {
  try {
    /* ────────── auth ────────── */
    const userIdHeader = req.headers.get("x-user-id");
    const userId = Number(userIdHeader);
    if (!userIdHeader || isNaN(userId)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized or invalid user ID" },
        { status: 401 }
      );
    }

    /* ────────── payload ────────── */
    const { datasets: incomingDatasets, leads: incomingLeads } = await req.json();

    if (!Array.isArray(incomingDatasets) || !incomingDatasets.length) {
      return NextResponse.json(
        { success: false, message: "No datasets provided" },
        { status: 400 }
      );
    }
    if (!Array.isArray(incomingLeads) || !incomingLeads.length) {
      return NextResponse.json(
        { success: false, message: "No leads provided" },
        { status: 400 }
      );
    }

    /* ────────── 1. insert leads, capture real IDs ────────── */
    const leadsToInsert = incomingLeads.map((l: Lead, idx: number) => ({
      email: l.email ?? `temp-${userId}-${idx}@placeholder.com`, // ensure required field
      user_id: userId,
      created_at: new Date(),
    }));

    const inserted = await db
      .insert(tempLeadsnew)
      .values(leadsToInsert)
      .$returningId();

    const idMap: Record<string, number> = {};
    inserted.forEach(({ id }, idx) => {
      const placeholder = incomingLeads[idx].id ?? `temp-${idx}`;
      idMap[String(placeholder)] = id;
    });

    /* ────────── 2. rewrite dataset.lead_ids with real IDs ────────── */
    const datasetsReady = incomingDatasets.map((ds: Dataset) => ({
      ...ds,
      lead_ids: ds.lead_ids
        .map((lid) => idMap[String(lid)])
        .filter(Boolean),
    }));

    /* ────────── 3. create datasets & link leads ────────── */
    const created = await Promise.all(
      datasetsReady.map(async (ds: Dataset) => {
        const { name, lead_ids } = ds;

        if (!lead_ids?.length) {
          throw new Error(`Dataset “${name}” ended up with 0 valid lead IDs`);
        }

        // ✅ Cast to number[] for inArray
        const numericLeadIds = lead_ids.map((id) => Number(id)).filter(Boolean);

        // Verify ownership
        const validRows = await db
          .select({ id: tempLeadsnew.id })
          .from(tempLeadsnew)
          .where(
            and(eq(tempLeadsnew.user_id, userId), inArray(tempLeadsnew.id, numericLeadIds))
          );

        const validIds = validRows.map((r) => r.id);
        if (!validIds.length) {
          throw new Error(
            `None of the supplied lead_ids for dataset “${name}” belong to the user`
          );
        }

        // Insert dataset
        const [{ id: datasetId }] = await db
          .insert(datasets)
          .values({
            name,
            total_leads: validIds.length,
            user_id: userId,
            created_at: new Date(),
          })
          .$returningId();

        // Update leads with datasetId
        await db
          .update(tempLeadsnew)
          .set({ datasetId })
          .where(inArray(tempLeadsnew.id, validIds));

        return { datasetId, name, totalLeads: validIds.length };
      })
    );

    return NextResponse.json({
      success: true,
      message: "Datasets created and leads mapped successfully",
      datasets: created,
    });
  } catch (err) {
    console.error("Dataset creation error:", err);
    return NextResponse.json(
      { success: false, error: "Internal Server Error", details: String(err) },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    /* ───────── auth ───────── */
    const userId = req.headers.get("x-user-id");
    const parsedUserId = Number(userId);
    if (!userId || isNaN(parsedUserId)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized or invalid user ID" },
        { status: 401 }
      );
    }

    /* ───────── search filter ───────── */
    const search = req.nextUrl.searchParams.get("search")?.trim() || "";

    const filters = [eq(datasets.user_id, parsedUserId)];
    if (search) {
      filters.push(like(datasets.name, `%${search}%`));
    }

    /* ───────── query with COUNT + GROUP BY ───────── */
    const results = await db
      .select({
        id: datasets.id,
        name: datasets.name,
        createdAt: datasets.created_at,
        total_leads: sql<number>`COUNT(${tempLeadsnew.id})`.as("totalLeads"),
      })
      .from(datasets)
      .leftJoin(tempLeadsnew, eq(datasets.id, tempLeadsnew.datasetId))
      .where(and(...filters))
      .groupBy(datasets.id, datasets.name, datasets.created_at);

    return NextResponse.json({ success: true, data: results });
  } catch (err) {
    console.error("Error fetching dataset counts:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error", details: String(err) },
      { status: 500 }
    );
  }
}
