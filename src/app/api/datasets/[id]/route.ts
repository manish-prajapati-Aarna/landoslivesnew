import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db'; // your db instance
import { datasets } from '@/db/schema'; // your datasets table
import { eq } from 'drizzle-orm';

export async function DELETE(req: NextRequest,  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = Number(( await params).id);

    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: 'Invalid ID' }, { status: 400 });
    }

    await db.delete(datasets).where(eq(datasets.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Dataset delete error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete dataset' }, { status: 500 });
  }
}
