// src/app/api/campaigns/[id]/delete/route.ts

import { db } from '@/db/db';
import { campaignMaster } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  req: NextRequest,
 { params }: { params: Promise<{ id: string }> }
) {
  const campaignId = Number(( await params).id);

  if (!campaignId || isNaN(campaignId)) {
    return NextResponse.json(
      { error: 'Invalid campaign ID' },
      { status: 400 }
    );
  }

  try {
    const result = await db
      .delete(campaignMaster)
      .where(eq(campaignMaster.id, campaignId));

    return NextResponse.json({
      success: true,
      message: 'Campaign permanently deleted from the database.',
      result,
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Something went wrong while deleting the campaign.' },
      { status: 500 }
    );
  }
}
