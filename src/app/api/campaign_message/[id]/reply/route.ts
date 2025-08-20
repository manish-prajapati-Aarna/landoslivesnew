
// import { NextRequest, NextResponse } from 'next/server';
// import { db } from '@/db/db';
// import { campaignMessage } from '@/db/schema';
// import { eq } from 'drizzle-orm';

// export async function POST(
//   req: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   const id = Number(params.id);

//   const {
//     reply,
//     type,
//     user_id,
//     campaign_list_id,
//     templeadsnew_id,
//   } = await req.json();

//   try {
//     const existing = await db
//       .select({ m_no: campaignMessage.m_no })
//       .from(campaignMessage)
//       .where(eq(campaignMessage.id, id));

//     const currentMno = existing[0]?.m_no ?? 0;

//     await db.insert(campaignMessage).values({
//       user_id,
//       campaign_list_id,
//       templeadsnew_id,
//       message: reply,
//       reply: '',
//       reply_id: templeadsnew_id,
//       type,
//       m_no: String(Number(currentMno) + 1),
//     });

//     return NextResponse.json({ success: true, message: 'Reply saved' });
//   } catch (error) {
//     console.error('Error saving reply:', error);
//     return NextResponse.json(
//       { success: false, error: 'Something went wrong' },
//       { status: 500 }
//     );
//   }
// }


import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMessage, tempLeadsnew } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(
  req: NextRequest,
 { params }: { params: Promise<{ id: string }> }
) {
  const id = Number(( await params).id);
 const userIdHeader = req.headers.get('x-user-id');
    const user_id = userIdHeader ? Number(userIdHeader) : null;

    if (!user_id || isNaN(user_id)) {
      return NextResponse.json(
        { success: false, message: 'Missing or invalid user ID' },
        { status: 400 }
      );
    }
  const {
    reply,
    type,
    campaign_list_id,
    templeadsnew_id,
    dataset_id,
  } = await req.json();

  try {
    // Get current message number
    const existing = await db
      .select({ m_no: campaignMessage.m_no })
      .from(campaignMessage)
      .where(eq(campaignMessage.id, id));

    const currentMno = existing[0]?.m_no ?? 0;

    // Insert reply as a new message
    await db.insert(campaignMessage).values({
      user_id,
      campaign_list_id,
      templeadsnew_id,
      dataset_id,
      message: reply,
      reply: '',
      reply_id: templeadsnew_id,
      type,
      m_no: String(Number(currentMno) + 1),
    });

    // Update the original message's reply field to 'yes'
    await db
      .update(campaignMessage)
      .set({ reply: 'yes' })
      .where(eq(campaignMessage.id, id));

    await db
      .update(tempLeadsnew)
      .set({
        tag: 'Hot',
        leadReply: 'yes',
      })
      .where(eq(tempLeadsnew.id, templeadsnew_id));
    return NextResponse.json({ success: true, message: 'Reply saved' });
  } catch (error) {
    console.error('Error saving reply:', error);
    return NextResponse.json(
      { success: false, error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
