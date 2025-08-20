import { db } from '@/db/db';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { campaignMessage, tempLeadsnew } from '@/db/schema';

export async function PUT(req: NextRequest) {
  try {
     const userIdHeader = req.headers.get('x-user-id');
    const user_id = userIdHeader ? Number(userIdHeader) : null;

    if (!user_id || isNaN(user_id)) {
      return NextResponse.json(
        { success: false, message: 'Missing or invalid user ID' },
        { status: 400 }
      );
    }
    const { messageId } = await req.json();

    if (!messageId) {
      return NextResponse.json({ success: false, message: 'Message ID required' }, { status: 400 });
    }

    // Step 1: Find the templeadsnew_id from campaign_message table
    const result = await db
      .select({ leadId: campaignMessage.templeadsnew_id })
      .from(campaignMessage)
      .where(eq(campaignMessage.id, messageId))
      .limit(1);

    const leadId = result?.[0]?.leadId;

    if (!leadId) {
      return NextResponse.json({ success: false, message: 'Lead not found for this message' }, { status: 404 });
    }

    // Step 2: Update the lead's tags
    await db
      .update(tempLeadsnew)
      .set({
        quality: '',
        strategy: '',
        size: '',
        location_tag: '',
      })
      .where(eq(tempLeadsnew.id, leadId));

    return NextResponse.json({ success: true, message: 'Tags removed successfully' });
  } catch (error) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error('Error removing tags:', errorMessage);
  return NextResponse.json(
    { success: false, message: 'Server error', error: errorMessage },
    { status: 500 }
  );
}

}
