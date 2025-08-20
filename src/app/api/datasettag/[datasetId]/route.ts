import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { tempLeadsnew } from '@/db/schema';
import { eq, and, inArray } from 'drizzle-orm';

// ✅ Correct context handling for App Router
export async function POST(
  req: NextRequest,
 { params }: { params: Promise<{ datasetId: string }> }
) {
  try {
    const datasetIdRaw = Number(( await params).datasetId); // ✅ Access from context.params
    console.log("Received datasetId:", datasetIdRaw); // Debugging

    // ✅ Validate datasetId
    const datasetId = Number(datasetIdRaw);
    if (!datasetIdRaw || isNaN(datasetId)) {
      return NextResponse.json(
        { success: false, message: 'Invalid or missing datasetId' },
        { status: 400 }
      );
    }

    const { quality, strategy, size, location_tag, leadIds } = await req.json();

    // ✅ Input validation
    if (!quality || !strategy || !size || !location_tag || !Array.isArray(leadIds) || leadIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'All fields (quality, strategy, size, location_tag) and leadIds[] are required' },
        { status: 400 }
      );
    }

    // ✅ Update leads using Drizzle ORM
    const result = await db
      .update(tempLeadsnew)
      .set({ quality, strategy, size, location_tag })
      .where(
        and(
          eq(tempLeadsnew.datasetId, datasetId),
          inArray(tempLeadsnew.id, leadIds)
        )
      );

    return NextResponse.json({ success: true, result });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Update error:', errorMessage);
    return NextResponse.json(
      { success: false, message: 'Failed to update leads', error: errorMessage },
      { status: 500 }
    );
  }
}
