

// import { db } from '@/db/db';
// import { NextResponse } from 'next/server';
// import { eq } from 'drizzle-orm';
// import { campaignMaster, datasets } from '@/db/schema';

// // function formatDate(date: Date | null): string | null {
// //   if (!date) return null;
// //   return date.toISOString().split('T')[0]; // Formats to "YYYY-MM-DD"
// // }

// export async function GET() {
//   try {
//     const rawCampaigns = await db
//       .select({
//         campaignId: campaignMaster.id,
//         campaignName: campaignMaster.campaign_name,
//         datasetName: datasets.name,
//         status: campaignMaster.status,
//      sequence:campaignMaster.sequence,
//       })
//       .from(campaignMaster)
//       .leftJoin(datasets, eq(campaignMaster.dataset_id, datasets.id));

//     // ✅ Format dates for the response
//     const campaigns = rawCampaigns.map((c) => ({
//       ...c,
//       // startDate: formatDate(c.startDate),
//       // endDate: formatDate(c.endDate),
//     }));

//     return NextResponse.json({ data: campaigns });
//   } catch (error) {
//     console.error('Error fetching campaigns:', error);
//     return NextResponse.json(
//       { error: 'Failed to fetch campaign data' },
//       { status: 500 }
//     );
//   }
// }

import { db } from '@/db/db';
import { NextRequest, NextResponse } from 'next/server';
import { eq} from 'drizzle-orm';
import { campaignMaster, datasets } from '@/db/schema';

export async function GET(req: NextRequest) {
  try {
    // ✅ Extract user_id from request header (or cookie/session if needed)
    const userIdHeader = req.headers.get('x-user-id');
    const userId = userIdHeader ? Number(userIdHeader) : null;
console.log("userId",userId);
    if (!userId || isNaN(userId)) {
      return NextResponse.json(
        { error: 'Missing or invalid user ID' },
        { status: 400 }
      );
    }

    // ✅ Query campaigns filtered by user_id
    const rawCampaigns = await db
      .select({
        campaignId: campaignMaster.id,
        campaignName: campaignMaster.campaign_name,
        datasetName: datasets.name,
        status: campaignMaster.status,
        sequence: campaignMaster.sequence,
      })
      .from(campaignMaster)
      .leftJoin(datasets, eq(campaignMaster.dataset_id, datasets.id))
      .where(eq(campaignMaster.user_id, userId)); // ✅ Filter by user

    const campaigns = rawCampaigns.map((c) => ({
      ...c,
    }));

    return NextResponse.json({ data: campaigns });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaign data' },
      { status: 500 }
    );
  }
}
