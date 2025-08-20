import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { tempLeadsnew } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const leadId = Number((await params).id);
    const body = await req.json();
    const { quality, strategy, size, location_tag } = body;

    // Optional: Add validation (if needed)
    if (!quality || !strategy || !size || !location_tag) {
      return NextResponse.json(
        { success: false, message: 'All fields (quality, strategy, size, location_tag) are required' },
        { status: 400 }
      );
    }

    // Update DB
    const result = await db
      .update(tempLeadsnew)
      .set({ quality, strategy, size, location_tag })
      .where(eq(tempLeadsnew.id, leadId));

    return NextResponse.json({ success: true, result });
  }catch (error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error('Update error:', errorMessage);
  return NextResponse.json(
    { success: false, message: 'Failed to update lead', error: errorMessage },
    { status: 500 }
  );
}

}
