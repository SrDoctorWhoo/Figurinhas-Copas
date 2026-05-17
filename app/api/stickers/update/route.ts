import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, action, count: directCount } = body;

    // Bulk reset all stickers in a single fast transaction
    if (action === 'reset') {
      await query(`UPDATE user_stickers SET count = 0;`);
      return NextResponse.json({ success: true, message: 'All stickers reset to 0' });
    }

    if (!code) {
      return NextResponse.json({ error: 'Sticker code is required' }, { status: 400 });
    }

    // First find the sticker
    const stickerRes = await query(`SELECT id FROM stickers WHERE code = $1`, [code]);
    if (stickerRes.rows.length === 0) {
      return NextResponse.json({ error: `Sticker with code ${code} not found` }, { status: 404 });
    }
    const stickerId = stickerRes.rows[0].id;

    let newCount = 0;

    if (action === 'increment') {
      const updateRes = await query(`
        INSERT INTO user_stickers (sticker_id, count)
        VALUES ($1, 1)
        ON CONFLICT (sticker_id)
        DO UPDATE SET count = user_stickers.count + 1
        RETURNING count;
      `, [stickerId]);
      newCount = parseInt(updateRes.rows[0].count);
    } else if (action === 'decrement') {
      const updateRes = await query(`
        INSERT INTO user_stickers (sticker_id, count)
        VALUES ($1, 0)
        ON CONFLICT (sticker_id)
        DO UPDATE SET count = GREATEST(0, user_stickers.count - 1)
        RETURNING count;
      `, [stickerId]);
      newCount = parseInt(updateRes.rows[0].count);
    } else if (action === 'set' && typeof directCount === 'number') {
      const updateRes = await query(`
        INSERT INTO user_stickers (sticker_id, count)
        VALUES ($1, $2)
        ON CONFLICT (sticker_id)
        DO UPDATE SET count = EXCLUDED.count
        RETURNING count;
      `, [stickerId, Math.max(0, directCount)]);
      newCount = parseInt(updateRes.rows[0].count);
    } else {
      return NextResponse.json({ error: 'Invalid action or parameters' }, { status: 400 });
    }

    return NextResponse.json({ code, count: newCount, success: true });
  } catch (error: any) {
    console.error('Error updating sticker count:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
