import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMessage, tempLeadsnew } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const leadIdParam = req.nextUrl.searchParams.get('leadId');
  const leadId = leadIdParam ? Number(leadIdParam) : null;

  const userIdHeader = req.headers.get('x-user-id');
  const userId = userIdHeader ? Number(userIdHeader) : null;

  if (!userId || isNaN(userId)) {
    return NextResponse.json(
      { success: false, message: 'Missing or invalid user ID' },
      { status: 400 }
    );
  }

  try {
    // WHERE conditions for both tables
    const whereConditions = [
      eq(campaignMessage.user_id, userId),      // Campaign message must belong to user
      eq(tempLeadsnew.user_id, userId)          // Lead must also belong to same user
    ];

    // Optional: if leadId is provided
    if (leadId && !isNaN(leadId)) {
      whereConditions.push(eq(campaignMessage.templeadsnew_id, leadId));
    }

    const messages = await db
      .select({
        message: campaignMessage.message,
        message_id: campaignMessage.id,
        type: campaignMessage.type,
        reply: campaignMessage.reply,
        reply_id: campaignMessage.reply_id,
        created_at: campaignMessage.created_at,
        campaign_list_id: campaignMessage.campaign_list_id,
        templeadsnew_id: campaignMessage.templeadsnew_id,

        // Lead details
        uploaded_at: tempLeadsnew.uploaded_at,
        property_address: tempLeadsnew.property_address,
        state: tempLeadsnew.state,
        quality: tempLeadsnew.quality,
        strategy: tempLeadsnew.strategy,
        size: tempLeadsnew.size,
        location_tag: tempLeadsnew.location_tag,
        city: tempLeadsnew.city,
        phone: tempLeadsnew.phone,
        replyStatus: tempLeadsnew.leadReply
      })
      .from(campaignMessage)
      .leftJoin(tempLeadsnew, eq(tempLeadsnew.id, campaignMessage.templeadsnew_id))
      .where(and(...whereConditions))
      .orderBy(campaignMessage.created_at); // Sort latest messages first

    return NextResponse.json({ success: true, messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
