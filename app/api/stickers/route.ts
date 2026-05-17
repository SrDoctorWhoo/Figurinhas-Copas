import { NextResponse } from 'next/server';
import { query, initDb } from '@/lib/db';

export async function GET() {
  try {
    // Ensure database is initialized
    await initDb();

    // Query all stickers joined with their owned count
    const stickersResult = await query(`
      SELECT 
        s.id, 
        s.code, 
        s.number, 
        s.name, 
        s.team_name, 
        s.team_code, 
        s.position, 
        s.group_name,
        s.flag,
        s.is_shiny, 
        COALESCE(us.count, 0) as count
      FROM stickers s
      LEFT JOIN user_stickers us ON s.id = us.sticker_id
      ORDER BY 
        CASE 
          WHEN s.group_name = 'FIFA World Cup' THEN 0 
          WHEN s.group_name = 'Coca-Cola' THEN 2 
          ELSE 1 
        END,
        s.group_name,
        s.team_name,
        s.number;
    `);

    const stickers = stickersResult.rows.map(row => ({
      ...row,
      count: parseInt(row.count),
    }));

    // Calculate general statistics
    const total = stickers.length;
    const owned = stickers.filter(s => s.count > 0).length;
    const missing = total - owned;
    
    // Total repeated count is the sum of (count - 1) for all stickers with count > 1
    const repeated = stickers.reduce((acc, s) => {
      return acc + (s.count > 1 ? s.count - 1 : 0);
    }, 0);

    const percentComplete = total > 0 ? Math.round((owned / total) * 100) : 0;

    // Get statistics per team
    const teamsStats: Record<string, { total: number; owned: number; repeated: number; flag: string; name: string; group: string }> = {};
    
    stickers.forEach(s => {
      if (!teamsStats[s.team_code]) {
        teamsStats[s.team_code] = {
          total: 0,
          owned: 0,
          repeated: 0,
          flag: s.flag,
          name: s.team_name,
          group: s.group_name,
        };
      }
      
      teamsStats[s.team_code].total += 1;
      if (s.count > 0) {
        teamsStats[s.team_code].owned += 1;
      }
      if (s.count > 1) {
        teamsStats[s.team_code].repeated += (s.count - 1);
      }
    });

    const teams = Object.keys(teamsStats).map(code => ({
      code,
      name: teamsStats[code].name,
      flag: teamsStats[code].flag,
      group: teamsStats[code].group,
      total: teamsStats[code].total,
      owned: teamsStats[code].owned,
      repeated: teamsStats[code].repeated,
      percent: Math.round((teamsStats[code].owned / teamsStats[code].total) * 100),
    }));

    // Sort teams as well by FWC first, then Groups, then Coca-Cola
    teams.sort((a, b) => {
      const getPriority = (group: string) => {
        if (group === 'FIFA World Cup') return 0;
        if (group === 'Coca-Cola') return 2;
        return 1;
      };
      
      const priorityA = getPriority(a.group);
      const priorityB = getPriority(b.group);
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      
      if (a.group !== b.group) {
        return a.group.localeCompare(b.group);
      }
      
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json({
      stickers,
      teams,
      stats: {
        total,
        owned,
        missing,
        repeated,
        percentComplete,
      }
    });
  } catch (error: any) {
    console.error('Error fetching stickers:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
