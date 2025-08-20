import { db } from '@/db/db';
import { campaignMessage } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const userIdHeader = req.headers.get('x-user-id');
    const userId = userIdHeader ? Number(userIdHeader) : null;

    if (!userId || isNaN(userId)) {
      return NextResponse.json({ success: false, message: 'Missing or invalid user ID' }, { status: 400 });
    }

    // Only count unseen messages
    const unseenMessages = await db
      .select()
      .from(campaignMessage)
      .where(
        and(
          eq(campaignMessage.user_id, userId),
          eq(campaignMessage.seen, false)
        )
      );

    return NextResponse.json({ success: true, count: unseenMessages.length });
  } catch (error) {
    console.error('Inbox count fetch error:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
