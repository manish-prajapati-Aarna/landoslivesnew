import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMaster, campaignMessage, tempLeadsnew, campaignList } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface Step {
  step: number;
  message: string;
  delay: number;
}

export async function POST(req: NextRequest) {
  try {
    const userIdHeader = req.headers.get('x-user-id');
    const user_id = userIdHeader ? Number(userIdHeader) : null;

    if (!user_id || isNaN(user_id)) {
      return NextResponse.json(
        { success: false, message: 'Missing or invalid user ID' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const {
      dataset_id,
      campaign_name,
      steps,
    }: {
      dataset_id: number;
      campaign_name: string;
      steps: Step[];
    } = body;

    // ✅ 1. Fetch leads for dataset
    const leads = await db
      .select({
        id: tempLeadsnew.id,
        name: tempLeadsnew.name,
        property_address: tempLeadsnew.property_address,
      })
      .from(tempLeadsnew)
      .where(eq(tempLeadsnew.datasetId, dataset_id));

    // ✅ 2. Prepare lead sequence
    const sequenceWithLeadData = leads.map((lead, index) => [
      index + 1,
      {
        name: lead.name ?? '',
        property_address: lead.property_address ?? '',
      },
    ]);

    // ✅ 3. Insert campaignMaster
    const [campaign] = await db
      .insert(campaignMaster)
      .values({
        user_id,
        dataset_id,
        campaign_name,
        sequence: JSON.stringify(sequenceWithLeadData),
        is_deleted: 1,
        status: 'active',
      })
      .$returningId();

    const campaign_id = campaign?.id as number;

    // ✅ 4. Insert campaignList
    const [list] = await db
      .insert(campaignList)
      .values({
        user_id,
        campaign_id,
      })
      .$returningId();

    const campaign_list_id = list?.id as number;

    // ✅ 5. Generate messages for step 1
    const step1 = steps[0];
    const messages = leads.map((lead) => ({
      user_id,
      campaign_list_id,
      templeadsnew_id: lead.id,
      dataset_id,
      message: step1.message
        .replace('{name}', lead.name ?? '')
        .replace('{property_address}', lead.property_address ?? ''),
      reply: '',
      m_no: '0',
      reply_id: 0,
      step: step1.step,
      type: 'SMS' as const,
    }));

    // ✅ 6. Insert messages
    await db.insert(campaignMessage).values(messages);

    return NextResponse.json({
      success: true,
      message: 'Campaign created successfully',
      campaign_id,
      campaign_list_id,
    });

  } catch (error: unknown) {
    let errorMessage = 'An unknown error occurred';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Error creating campaign:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Error creating campaign',
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
