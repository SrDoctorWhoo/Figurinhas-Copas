export interface Sticker {
  id?: number;
  code: string;
  number: number;
  name: string;
  team_name: string;
  team_code: string;
  position: string;
  group_name: string;
  flag: string;
  is_shiny: boolean;
  count: number;
}

export const staticTeams = [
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
  { code: 'SCO', name: 'Escócia', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', group: 'C' },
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
  { code: 'ENG', name: 'Inglaterra', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'L' },
  { code: 'CRO', name: 'Croácia', flag: '🇭🇷', group: 'L' },
  { code: 'GHA', name: 'Gana', flag: '🇬🇭', group: 'L' },
  { code: 'PAN', name: 'Panamá', flag: '🇵🇦', group: 'L' }
];

export const generateStaticStickers = (): Omit<Sticker, 'count'>[] => {
  const list: Omit<Sticker, 'count'>[] = [];

  // 1. FWC (FIFA World Cup) - 20 Stickers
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
    list.push({
      code: `FWC-${s.num.toString().padStart(2, '0')}`,
      number: s.num,
      name: s.name,
      team_name: 'FIFA World Cup',
      team_code: 'FWC',
      position: 'Especial',
      group_name: 'FIFA World Cup',
      flag: '🏆',
      is_shiny: s.shiny
    });
  }

  // 2. Teams - 960 Stickers (20 per team)
  for (const team of staticTeams) {
    const groupName = `Grupo ${team.group}`;
    for (let num = 1; num <= 20; num++) {
      list.push({
        code: `${team.code}-${num.toString().padStart(2, '0')}`,
        number: num,
        name: num === 1 ? 'Escudo' : `Jogador ${num.toString().padStart(2, '0')}`,
        team_name: team.name,
        team_code: team.code,
        position: num === 1 ? 'Especial' : 'Jogador',
        group_name: groupName,
        flag: team.flag,
        is_shiny: num === 1
      });
    }
  }

  // 3. Coca-Cola - 14 Stickers
  for (let num = 1; num <= 14; num++) {
    list.push({
      code: `CC-${num.toString().padStart(2, '0')}`,
      number: num,
      name: `Figurinha Coca-Cola CC-${num.toString().padStart(2, '0')}`,
      team_name: 'Coca-Cola',
      team_code: 'CC',
      position: 'Especial',
      group_name: 'Coca-Cola',
      flag: '🔴',
      is_shiny: true
    });
  }

  return list;
};
