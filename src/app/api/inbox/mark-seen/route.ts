import { db } from '@/db/db';
import { campaignMessage } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const userIdHeader = req.headers.get('x-user-id');
    const userId = userIdHeader ? Number(userIdHeader) : null;

    if (!userId || isNaN(userId)) {
      return NextResponse.json({ success: false, message: 'Invalid user ID' }, { status: 400 });
    }

    // Mark all unseen messages as seen for this user
    await db
      .update(campaignMessage)
      .set({ seen: true })
      .where(eq(campaignMessage.user_id, userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking messages seen:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
