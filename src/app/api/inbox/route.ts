import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMessage, tempLeadsnew } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const userIdHeader = req.headers.get('x-user-id');
  const user_id = userIdHeader ? Number(userIdHeader) : null;

  if (!user_id || isNaN(user_id)) {
    return NextResponse.json(
      { success: false, message: 'Missing or invalid user ID' },
      { status: 400 }
    );
  }

  try {
    const messages = await db
      .select({
        uploaded_at: tempLeadsnew.uploaded_at,
        property_address: tempLeadsnew.property_address,
        replyStatus: tempLeadsnew.leadReply,
        message: campaignMessage.message,
        message_id: campaignMessage.id,
        campaign_list_id: campaignMessage.campaign_list_id,
        templeadsnew_id: campaignMessage.templeadsnew_id,
        type: campaignMessage.type,
        reply: campaignMessage.reply,
        reply_id: campaignMessage.reply_id,
        created_at: campaignMessage.created_at
      })
      .from(campaignMessage)
      .leftJoin(tempLeadsnew, eq(tempLeadsnew.id, campaignMessage.templeadsnew_id))
      .where(eq(campaignMessage.user_id, user_id)) // Filter by logged-in user ID
      .orderBy(campaignMessage.created_at); // Optional: sort messages by latest

    console.log("Fetched messages count:", messages.length);
    return NextResponse.json({ success: true, messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
