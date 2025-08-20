import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { campaignMaster, tempLeadsnew } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
     const userIdHeader = req.headers.get('x-user-id');
        const user_id = userIdHeader ? Number(userIdHeader) : null;
    
        if (!user_id || isNaN(user_id)) {
          return NextResponse.json(
            { success: false, message: 'Missing or invalid user ID' },
            { status: 400 }
          );
        }
    const idParam = req.nextUrl.pathname.split('/').pop();
    const id = Number(idParam);

    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid campaign ID' }, { status: 400 });
    }

    const rawData = await db
      .select({
        campaignMaster: {
          id: campaignMaster.id,
          campaignName: campaignMaster.campaign_name,
          dataset_id: campaignMaster.dataset_id,
         
          status: campaignMaster.status,
        },
        tempLeadsnew: {
          id: tempLeadsnew.id,
          datasetId: tempLeadsnew.datasetId,
          name: tempLeadsnew.name,
          phone: tempLeadsnew.phone,
          property_address: tempLeadsnew.property_address,
          zip: tempLeadsnew.zip,
          city: tempLeadsnew.city,
          state: tempLeadsnew.state,
          zoning: tempLeadsnew.zoning,
          status: tempLeadsnew.status,
          
        },
      })
      .from(campaignMaster)
      .leftJoin(tempLeadsnew, eq(tempLeadsnew.datasetId, campaignMaster.dataset_id))
      .where(eq(campaignMaster.id, id));

    if (!rawData || rawData.length === 0) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const campaign = rawData[0].campaignMaster;
    const leads = rawData
      .filter(entry => entry.tempLeadsnew !== null)
      .map(entry => entry.tempLeadsnew);

    return NextResponse.json({
      data: {
        campaign,
        leads,
      },
    });
  } catch (error) {
    console.error('Error in /api/campaign/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
