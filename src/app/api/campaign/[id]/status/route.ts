import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMaster } from '@/db/schema';
import { eq } from 'drizzle-orm';

const allowedStatuses = ['active', 'paused', 'completed'] as const;

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const  id  =  Number(( await params).id);
  const body = await req.json();
  const { status } = body;

  // Validate ID and status
  const campaignId = Number(id);
  if (!campaignId || !allowedStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid campaign ID or status' }, { status: 400 });
  }

  try {
    await db
      .update(campaignMaster)
      .set({ status })
      .where(eq(campaignMaster.id, campaignId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DB update error:', error);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}
