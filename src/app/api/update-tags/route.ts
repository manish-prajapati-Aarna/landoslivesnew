import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { tempLeadsnew } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, quality, strategy, size, location_tag } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: 'ID is required' }, { status: 400 });
    }

    await db
      .update(tempLeadsnew)
      .set({
        quality,
        strategy,
        size,
        location_tag,
      })
      .where(eq(tempLeadsnew.id, id));

    return NextResponse.json({
      success: true,
      message: 'Tags updated successfully',
    });
  } catch (error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error('Update error:', errorMessage);
  return NextResponse.json(
    { success: false, message: 'Failed to update tag', error: errorMessage },
    { status: 500 }
  );
}

}
