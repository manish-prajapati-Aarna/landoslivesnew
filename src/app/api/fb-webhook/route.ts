// /app/api/fb-webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/db";                       // ← your Drizzle connection
import { eq } from "drizzle-orm";
import { leadsfb, facebookPages } from "@/db/schema"; // ← include the pages table
interface LeadField {
  name: string;
  values?: string[];
}

/*****************************************************************
 * 1)  GET  — Facebook’s “verify” handshake
 *****************************************************************/
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const mode       = searchParams.get("hub.mode");
  const token      = searchParams.get("hub.verify_token");
  const challenge  = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === "landos_verify_123") {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Verification failed", { status: 403 });
}

/*****************************************************************
 * 2)  POST — Receive lead → fetch full data → save to DB
 *****************************************************************/
export async function POST(req: NextRequest) {
  try {
    /* ---------------- Decode the webhook envelope ---------------- */
    const body       = await req.json();
    const entry      = body.entry?.[0];
    const change     = entry?.changes?.[0];
    const leadgenId  = change?.value?.leadgen_id as string | undefined;
    const pageId     = entry?.id           as string | undefined;

    if (!leadgenId || !pageId) {
      return new NextResponse("Invalid payload", { status: 400 });
    }

    /* ---------------- Look up page info in DB ---------------- */
    const pageRow = await db
      .select({
        accessToken: facebookPages.accessToken,
        userId:      facebookPages.userId,
      })
      .from(facebookPages)
      .where(eq(facebookPages.pageId, pageId))
      .limit(1);

    if (pageRow.length === 0) {
      return new NextResponse("Page not registered", { status: 400 });
    }
    const { accessToken, userId } = pageRow[0];

    /* ---------------- Fetch full lead data from Graph API ---------------- */
    const graphUrl  =
      `https://graph.facebook.com/v18.0/${leadgenId}` +
      `?fields=field_data&access_token=${accessToken}`;

    const leadRes   = await fetch(graphUrl);
    if (!leadRes.ok) {
      const txt = await leadRes.text();
      console.error("Graph error:", txt);
      return new NextResponse("Graph API error", { status: 500 });
    }

    const leadData  = await leadRes.json();

    /* ---------------- Extract name / phone / email ---------------- */
    const fieldMap: Record<string, string> = {};
    (leadData.field_data || []).forEach((f: LeadField) => {
      fieldMap[f.name] = f.values?.[0] ?? "";
    });

    const name  = fieldMap.full_name     ?? "";
    const phone = fieldMap.phone_number  ?? "";
    const email = fieldMap.email         ?? "";

    /* ---------------- Save to DB ---------------- */
    await db.insert(leadsfb).values({
      userId,
      name,
      phone,
      email,
    });

    console.log(`✅ Lead ${leadgenId} saved for user ${userId}`);
    return new NextResponse("EVENT_RECEIVED", { status: 200 });
  } catch (err) {
    console.error("Webhook error:", err);
    return new NextResponse("Internal error", { status: 500 });
  }
}
