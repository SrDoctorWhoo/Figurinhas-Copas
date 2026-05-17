import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'mari_password_2026',
  database: process.env.DB_DATABASE || 'mari_figurinhas',
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  return res;
}

export async function initDb() {
  try {
    // Check if the 'group_name' column exists. If not, drop and recreate tables to apply migration.
    const tableExists = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'stickers'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      const colCheck = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='stickers' AND column_name='group_name';
      `);
      
      if (colCheck.rows.length === 0) {
        console.log('Migration required: column group_name does not exist. Recreating tables...');
        await query(`DROP TABLE IF EXISTS user_stickers, stickers CASCADE;`);
      } else {
        // Also check if flag column is too small (needs to be 50)
        const colLenCheck = await query(`
          SELECT character_maximum_length 
          FROM information_schema.columns 
          WHERE table_name='stickers' AND column_name='flag';
        `);
        
        if (colLenCheck.rows.length > 0 && colLenCheck.rows[0].character_maximum_length < 50) {
          console.log('Migration required: flag column size is too small. Recreating tables...');
          await query(`DROP TABLE IF EXISTS user_stickers, stickers CASCADE;`);
        }
      }
    }

    // 1. Create tables with new columns
    await query(`
      CREATE TABLE IF NOT EXISTS stickers (
        id SERIAL PRIMARY KEY,
        code VARCHAR(20) UNIQUE NOT NULL,
        number INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        team_name VARCHAR(100) NOT NULL,
        team_code VARCHAR(10) NOT NULL,
        position VARCHAR(50) NOT NULL,
        group_name VARCHAR(50) NOT NULL,
        flag VARCHAR(50) NOT NULL,
        is_shiny BOOLEAN DEFAULT FALSE
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_stickers (
        id SERIAL PRIMARY KEY,
        sticker_id INT REFERENCES stickers(id) ON DELETE CASCADE UNIQUE,
        count INT DEFAULT 0 CHECK (count >= 0)
      );
    `);

    // 2. Check if the database has exactly the 994 stickers.
    // If not, clear and re-seed with the real 2026 checklist!
    const countCheck = await query(`SELECT COUNT(*) FROM stickers;`);
    const totalStickers = parseInt(countCheck.rows[0].count);

    // Force a re-seed if we find the old mock names in the database
    const oldSeedCheck = await query(`SELECT COUNT(*) FROM stickers WHERE name = 'Neymar Jr';`);
    const hasOldSeed = parseInt(oldSeedCheck.rows[0].count) > 0;

    if (totalStickers !== 994 || hasOldSeed) {
      console.log(`Re-seeding database to remove player names and apply clean generic slots...`);
      await query(`TRUNCATE TABLE user_stickers CASCADE;`);
      await query(`TRUNCATE TABLE stickers CASCADE;`);
      await seedStickers();
    } else {
      console.log('Database already has the correct 994 stickers.');
    }
  } catch (error) {
    console.error('Error during database initialization:', error);
  }
}

async function seedStickers() {
  // Definition of the 48 teams of the 2026 World Cup from the PDF
  const teams = [
    // GRUPO A
    { code: 'MEX', name: 'México', flag: '🇲🇽', group: 'A' },
    { code: 'RSA', name: 'África do Sul', flag: '🇿🇦', group: 'A' },
    { code: 'KOR', name: 'Coréia do Sul', flag: '🇰🇷', group: 'A' },
    { code: 'CZE', name: 'República Tcheca', flag: '🇨🇿', group: 'A' },
    // GRUPO B
    { code: 'CAN', name: 'Canadá', flag: '🇨🇦', group: 'B' },
    { code: 'BIH', name: 'Bósnia-Herzegovina', flag: '🇧🇦', group: 'B' },
    { code: 'QAT', name: 'Catar', flag: '🇶🇦', group: 'B' },
    { code: 'SUI', name: 'Suíça', flag: '🇨🇭', group: 'B' },
    // GRUPO C
    { code: 'BRA', name: 'Brasil', flag: '🇧🇷', group: 'C' },
    { code: 'MAR', name: 'Marrocos', flag: '🇲🇦', group: 'C' },
    { code: 'HAI', name: 'Haiti', flag: '🇭🇹', group: 'C' },
    { code: 'SCO', name: 'Escócia', flag: '🏴\u200D󠁧\u200D󠁢\u200D󠁳\u200D󠁣\u200D󠁴\u200D󠁿', group: 'C' },
    // GRUPO D
    { code: 'USA', name: 'Estados Unidos', flag: '🇺🇸', group: 'D' },
    { code: 'PAR', name: 'Paraguai', flag: '🇵🇾', group: 'D' },
    { code: 'AUS', name: 'Austrália', flag: '🇦🇺', group: 'D' },
    { code: 'TUR', name: 'Turquia', flag: '🇹🇷', group: 'D' },
    // GRUPO E
    { code: 'GER', name: 'Alemanha', flag: '🇩🇪', group: 'E' },
    { code: 'CUW', name: 'Curaçao', flag: '🇨🇼', group: 'E' },
    { code: 'CIV', name: 'Costa do Marfim', flag: '🇨🇮', group: 'E' },
    { code: 'ECU', name: 'Equador', flag: '🇪🇨', group: 'E' },
    // GRUPO F
    { code: 'NED', name: 'Holanda', flag: '🇳🇱', group: 'F' },
    { code: 'JPN', name: 'Japão', flag: '🇯🇵', group: 'F' },
    { code: 'SWE', name: 'Suécia', flag: '🇸🇪', group: 'F' },
    { code: 'TUN', name: 'Tunísia', flag: '🇹🇳', group: 'F' },
    // GRUPO G
    { code: 'BEL', name: 'Bélgica', flag: '🇧🇪', group: 'G' },
    { code: 'EGY', name: 'Egito', flag: '🇪🇬', group: 'G' },
    { code: 'IRN', name: 'Irã', flag: '🇮🇷', group: 'G' },
    { code: 'NZL', name: 'Nova Zelândia', flag: '🇳🇿', group: 'G' },
    // GRUPO H
    { code: 'ESP', name: 'Espanha', flag: '🇪🇸', group: 'H' },
    { code: 'CPV', name: 'Cabo Verde', flag: '🇨🇻', group: 'H' },
    { code: 'KSA', name: 'Arábia Saudita', flag: '🇸🇦', group: 'H' },
    { code: 'URU', name: 'Uruguai', flag: '🇺🇾', group: 'H' },
    // GRUPO I
    { code: 'FRA', name: 'França', flag: '🇫🇷', group: 'I' },
    { code: 'SEN', name: 'Senegal', flag: '🇸🇳', group: 'I' },
    { code: 'IRQ', name: 'Iraque', flag: '🇮🇶', group: 'I' },
    { code: 'NOR', name: 'Noruega', flag: '🇳🇴', group: 'I' },
    // GRUPO J
    { code: 'ARG', name: 'Argentina', flag: '🇦🇷', group: 'J' },
    { code: 'ALG', name: 'Argélia', flag: '🇩🇿', group: 'J' },
    { code: 'AUT', name: 'Áustria', flag: '🇦🇹', group: 'J' },
    { code: 'JOR', name: 'Jordânia', flag: '🇯🇴', group: 'J' },
    // GRUPO K
    { code: 'POR', name: 'Portugal', flag: '🇵🇹', group: 'K' },
    { code: 'COD', name: 'Congo', flag: '🇨🇩', group: 'K' },
    { code: 'UZB', name: 'Uzbequistão', flag: '🇺🇿', group: 'K' },
    { code: 'COL', name: 'Colômbia', flag: '🇨🇴', group: 'K' },
    // GRUPO L
    { code: 'ENG', name: 'Inglaterra', flag: '🏴\u200D󠁧\u200D󠁢\u200D󠁥\u200D󠁮\u200D󠁧\u200D󠁿', group: 'L' },
    { code: 'CRO', name: 'Croácia', flag: '🇭🇷', group: 'L' },
    { code: 'GHA', name: 'Gana', flag: '🇬🇭', group: 'L' },
    { code: 'PAN', name: 'Panamá', flag: '🇵🇦', group: 'L' }
  ];

  console.log('Seeding database with 994 stickers...');

  // 1. Seed FWC (FIFA World Cup) - 20 Stickers
  const fwcStickers = [
    { num: 0, name: 'Página Inicial 00 (Taça)', shiny: true },
    { num: 1, name: 'Página Inicial 01 (Emblema)', shiny: true },
    { num: 2, name: 'Página Inicial 02 (Mascote)', shiny: true },
    { num: 3, name: 'Página Inicial 03 (Bola)', shiny: true },
    { num: 4, name: 'Página Inicial 04 (Pôster)', shiny: true },
    { num: 5, name: 'Página Inicial 05 (Estádio Azteca)', shiny: false },
    { num: 6, name: 'Página Inicial 06 (Estádio MetLife)', shiny: false },
    { num: 7, name: 'Página Inicial 07 (Estádio BC Place)', shiny: false },
    { num: 8, name: 'Página Inicial 08 (Logo FIFA)', shiny: true },
    // History (9 to 19)
    { num: 9, name: 'FWC History 09 (Uruguai 1930)', shiny: false },
    { num: 10, name: 'FWC History 10 (Itália 1934)', shiny: false },
    { num: 11, name: 'FWC History 11 (Brasil 1958)', shiny: false },
    { num: 12, name: 'FWC History 12 (Inglaterra 1966)', shiny: false },
    { num: 13, name: 'FWC History 13 (Alemanha 1974)', shiny: false },
    { num: 14, name: 'FWC History 14 (Argentina 1978)', shiny: false },
    { num: 15, name: 'FWC History 15 (Espanha 1982)', shiny: false },
    { num: 16, name: 'FWC History 16 (França 1998)', shiny: false },
    { num: 17, name: 'FWC History 17 (Japão/Coreia 2002)', shiny: false },
    { num: 18, name: 'FWC History 18 (África do Sul 2010)', shiny: false },
    { num: 19, name: 'FWC History 19 (Catar 2022)', shiny: true }
  ];

  for (const s of fwcStickers) {
    const code = `FWC-${s.num.toString().padStart(2, '0')}`;
    await query(`
      INSERT INTO stickers (code, number, name, team_name, team_code, position, group_name, flag, is_shiny)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (code) DO NOTHING;
    `, [code, s.num, s.name, 'FIFA World Cup', 'FWC', 'Especial', 'FIFA World Cup', '🏆', s.shiny]);
  }

  // 2. Seed 48 Teams - 960 Stickers (20 per team)
  for (const team of teams) {
    const groupName = `Grupo ${team.group}`;
    for (let num = 1; num <= 20; num++) {
      const code = `${team.code}-${num.toString().padStart(2, '0')}`;
      let name = '';
      let position = '';
      let isShiny = false;

      if (num === 1) {
        name = `Escudo`;
        position = 'Especial';
        isShiny = true;
      } else {
        name = `Jogador ${num.toString().padStart(2, '0')}`;
        position = 'Jogador';
        isShiny = false;
      }

      await query(`
        INSERT INTO stickers (code, number, name, team_name, team_code, position, group_name, flag, is_shiny)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (code) DO NOTHING;
      `, [code, num, name, team.name, team.code, position, groupName, team.flag, isShiny]);
    }
  }

  // 3. Seed Coca-Cola stickers - 14 Stickers
  for (let num = 1; num <= 14; num++) {
    const code = `CC-${num.toString().padStart(2, '0')}`;
    const name = `Figurinha Coca-Cola CC-${num.toString().padStart(2, '0')}`;
    await query(`
      INSERT INTO stickers (code, number, name, team_name, team_code, position, group_name, flag, is_shiny)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (code) DO NOTHING;
    `, [code, num, name, 'Coca-Cola', 'CC', 'Especial', 'Coca-Cola', '🔴', true]); // Coca-Cola are always shiny/special!
  }

  // 4. Map everything inside user_stickers with initial count 0
  await query(`
    INSERT INTO user_stickers (sticker_id, count)
    SELECT id, 0 FROM stickers
    ON CONFLICT (sticker_id) DO NOTHING;
  `);

  console.log('Database seeded with 994 stickers successfully!');
}
