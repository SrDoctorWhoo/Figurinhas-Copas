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

export const getDefaultCollection = (): Record<string, number> => {
  const counts: Record<string, number> = {};
  
  // 1. All 994 stickers start with count = 1 (glued/owned) by default!
  const allStickers = generateStaticStickers();
  allStickers.forEach(s => {
    counts[s.code] = 1;
  });
  
  // 2. These are the 421 missing stickers (count = 0)
  const missingCodes = [
    "FWC-03","FWC-06","FWC-08","MEX-11","MEX-15","MEX-19","RSA-06","RSA-15","RSA-18",
    "KOR-02","KOR-05","KOR-11","KOR-12","KOR-16","KOR-17","CZE-01","CZE-04","CZE-12",
    "CZE-16","CZE-18","CZE-19","CZE-20","CAN-02","CAN-03","CAN-04","CAN-10","CAN-15",
    "CAN-16","CAN-20","BIH-01","BIH-02","BIH-05","BIH-06","BIH-08","BIH-12","BIH-13",
    "BIH-14","BIH-15","BIH-16","BIH-17","QAT-03","QAT-05","QAT-07","QAT-11","QAT-14",
    "QAT-17","QAT-19","SUI-01","SUI-04","SUI-09","SUI-12","SUI-13","SUI-16","SUI-17",
    "SUI-19","SUI-20","BRA-04","BRA-05","BRA-10","BRA-13","BRA-15","BRA-19","MAR-04",
    "MAR-09","MAR-13","MAR-14","MAR-18","HAI-03","HAI-04","HAI-07","HAI-10","HAI-12",
    "HAI-18","HAI-19","SCO-07","SCO-09","SCO-11","SCO-12","SCO-13","SCO-14","SCO-16",
    "SCO-18","SCO-20","USA-01","USA-04","USA-05","USA-06","USA-07","USA-08","USA-10",
    "USA-12","USA-13","USA-15","USA-17","USA-19","PAR-05","PAR-07","PAR-09","PAR-11",
    "PAR-12","PAR-13","PAR-14","PAR-16","PAR-17","PAR-18","PAR-20","AUS-05","AUS-06",
    "AUS-10","AUS-15","AUS-17","TUR-02","TUR-06","TUR-09","TUR-10","TUR-12","TUR-14",
    "TUR-15","TUR-17","TUR-18","TUR-19","GER-01","GER-13","GER-14","GER-16","GER-19",
    "GER-20","CUW-02","CUW-04","CUW-05","CUW-08","CUW-09","CUW-12","CUW-13","CUW-14",
    "CUW-18","CUW-19","CUW-20","CIV-01","CIV-04","CIV-05","CIV-07","CIV-09","CIV-18",
    "CIV-20","ECU-03","ECU-05","ECU-08","ECU-12","ECU-13","ECU-14","ECU-17","ECU-18",
    "NED-01","NED-03","NED-07","NED-13","NED-16","NED-18","NED-20","JPN-01","JPN-02",
    "JPN-06","JPN-07","JPN-10","JPN-11","JPN-13","JPN-14","JPN-15","JPN-16","JPN-18",
    "JPN-19","JPN-20","SWE-01","SWE-02","SWE-03","SWE-05","SWE-07","SWE-08","SWE-10",
    "SWE-12","SWE-17","TUN-01","TUN-02","TUN-05","TUN-09","TUN-13","TUN-17","TUN-19",
    "BEL-01","BEL-02","BEL-05","BEL-06","BEL-09","BEL-10","BEL-15","BEL-16","BEL-19",
    "EGY-02","EGY-03","EGY-07","EGY-09","EGY-10","EGY-11","EGY-15","EGY-16","EGY-17",
    "EGY-19","EGY-20","IRN-01","IRN-04","IRN-05","IRN-07","IRN-08","IRN-09","IRN-12",
    "IRN-14","IRN-18","IRN-19","NZL-03","NZL-05","NZL-07","NZL-11","NZL-12","NZL-16",
    "NZL-17","NZL-18","NZL-20","ESP-01","ESP-05","ESP-09","ESP-11","ESP-12","ESP-13",
    "ESP-14","ESP-17","ESP-19","CPV-01","CPV-04","CPV-08","CPV-09","CPV-12","CPV-13",
    "CPV-17","KSA-01","KSA-02","KSA-03","KSA-05","KSA-06","KSA-09","KSA-11","KSA-16",
    "KSA-20","URU-02","URU-03","URU-04","URU-06","URU-08","URU-09","URU-10","URU-11",
    "URU-12","URU-13","URU-15","URU-16","URU-19","URU-20","FRA-02","FRA-04","FRA-05",
    "FRA-06","FRA-08","FRA-09","FRA-10","FRA-12","FRA-13","FRA-14","FRA-16","FRA-18",
    "FRA-20","SEN-02","SEN-03","SEN-07","SEN-14","SEN-15","SEN-16","SEN-18","IRQ-01",
    "IRQ-02","IRQ-03","IRQ-04","IRQ-05","IRQ-06","IRQ-08","IRQ-09","IRQ-10","IRQ-12",
    "IRQ-13","IRQ-15","IRQ-16","IRQ-17","IRQ-18","IRQ-19","IRQ-20","NOR-02","NOR-06",
    "NOR-07","NOR-11","NOR-19","ARG-03","ARG-05","ARG-13","ALG-01","ALG-02","ALG-04",
    "ALG-06","ALG-09","ALG-10","ALG-11","ALG-12","ALG-13","ALG-15","ALG-16","ALG-19",
    "AUT-02","AUT-03","AUT-04","AUT-07","AUT-08","AUT-11","AUT-12","AUT-16","AUT-17",
    "AUT-20","JOR-02","JOR-03","JOR-04","JOR-08","JOR-09","JOR-12","JOR-14","JOR-17",
    "JOR-18","POR-03","POR-05","POR-06","POR-07","POR-10","POR-13","POR-14","POR-15",
    "POR-18","COD-01","COD-02","COD-04","COD-05","COD-06","COD-12","COD-13","COD-15",
    "COD-16","COD-17","COD-18","COD-19","COD-20","UZB-01","UZB-02","UZB-04","UZB-06",
    "UZB-09","UZB-10","UZB-14","UZB-16","UZB-18","COL-02","COL-03","COL-06","COL-10",
    "COL-14","COL-15","COL-16","COL-18","COL-19","ENG-01","ENG-02","ENG-05","ENG-06",
    "ENG-09","ENG-10","ENG-12","ENG-18","CRO-01","CRO-07","CRO-10","CRO-11","CRO-13",
    "CRO-14","CRO-16","CRO-19","CRO-20","GHA-01","GHA-02","GHA-04","GHA-05","GHA-06",
    "GHA-08","GHA-13","GHA-14","GHA-18","GHA-19","PAN-01","PAN-02","PAN-03","PAN-05",
    "PAN-07","PAN-09","PAN-14","PAN-16","PAN-18","FWC-10","FWC-17"
  ];
  
  // 3. These are the 24 repeated stickers (count = 2)
  const repeatedCodes = [
    "RSA-05","KOR-18","HAI-17","USA-09","USA-14","PAR-04","AUS-09","AUS-11","AUS-18",
    "AUS-20","CIV-13","ECU-06","ECU-10","ECU-15","NED-12","JPN-08","BEL-03","ESP-08",
    "NOR-14","ARG-11","ARG-17","UZB-07","GHA-12","GHA-15"
  ];
  
  missingCodes.forEach(code => {
    counts[code] = 0;
  });
  
  repeatedCodes.forEach(code => {
    counts[code] = 2;
  });
  
  return counts;
};
