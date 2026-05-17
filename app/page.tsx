'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  Search, 
  Share2, 
  Plus, 
  Minus, 
  Check, 
  Sparkles, 
  Grid, 
  Layers, 
  TrendingUp, 
  AlertCircle, 
  X, 
  RotateCcw,
  Copy,
  Info
} from 'lucide-react';
import { generateStaticStickers, staticTeams, Sticker, getDefaultCollection } from '@/lib/staticStickers';

interface Team {
  code: string;
  name: string;
  flag: string;
  total: number;
  owned: number;
  repeated: number;
  percent: number;
}

interface Stats {
  total: number;
  owned: number;
  missing: number;
  repeated: number;
  percentComplete: number;
}

export default function Home() {
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    owned: 0,
    missing: 0,
    repeated: 0,
    percentComplete: 0,
  });

  const [loading, setLoading] = useState(true);
  const [updatingCode, setUpdatingCode] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OWNED' | 'MISSING' | 'REPEATED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Helper to fetch flag image CDN url (workaround for Windows flag emojis issue)
  const getFlagUrl = (teamCode: string) => {
    if (teamCode === 'FWC') return null;
    if (teamCode === 'CC') return null;
    
    const isoMap: Record<string, string> = {
      MEX: 'mx', RSA: 'za', KOR: 'kr', CZE: 'cz',
      CAN: 'ca', BIH: 'ba', QAT: 'qa', SUI: 'ch',
      BRA: 'br', MAR: 'ma', HAI: 'ht', SCO: 'gb-sct',
      USA: 'us', PAR: 'py', AUS: 'au', TUR: 'tr',
      GER: 'de', CUW: 'cw', CIV: 'ci', ECU: 'ec',
      NED: 'nl', JPN: 'jp', SWE: 'se', TUN: 'tn',
      BEL: 'be', EGY: 'eg', IRN: 'ir', NZL: 'nz',
      ESP: 'es', CPV: 'cv', KSA: 'sa', URU: 'uy',
      FRA: 'fr', SEN: 'sn', IRQ: 'iq', NOR: 'no',
      ARG: 'ar', ALG: 'dz', AUT: 'at', JOR: 'jo',
      POR: 'pt', COD: 'cd', UZB: 'uz', COL: 'co',
      ENG: 'gb-eng', CRO: 'hr', GHA: 'gh', PAN: 'pa'
    };

    const iso = isoMap[teamCode];
    if (!iso) return null;
    return `https://flagcdn.com/w40/${iso}.png`;
  };

  // Export full album as Excel (CSV) using UTF-8 BOM for Windows compatibility
  const exportToCSV = () => {
    const headers = ['Código', 'Nome', 'Seleção', 'Grupo', 'Posição', 'Especial/Brilhante', 'Quantidade', 'Status'];
    
    const rows = stickers.map(s => {
      const isShiny = s.is_shiny ? 'Sim' : 'Não';
      const status = s.count > 1 ? 'Repetida' : s.count === 1 ? 'Colada' : 'Faltando';
      return [
        s.code,
        s.name,
        s.team_name,
        s.group_name || '',
        s.position,
        isShiny,
        s.count.toString(),
        status
      ];
    });

    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `album_copa_2026_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Load stickers on startup with LocalStorage and fallback migration
  useEffect(() => {
    const initializeStickers = async () => {
      try {
        setLoading(true);
        const staticStickers = generateStaticStickers();
        
        // 1. Check if LocalStorage has the collection
        const localData = localStorage.getItem('mari_copa_2026_collection');
        let countsMap: Record<string, number> = {};
        let needsInitialization = false;
        
        if (localData) {
          try {
            countsMap = JSON.parse(localData);
            if (Object.keys(countsMap).length === 0) {
              needsInitialization = true;
            }
          } catch (e) {
            console.error('Failed to parse local storage:', e);
            needsInitialization = true;
          }
        } else {
          needsInitialization = true;
        }

        if (needsInitialization) {
          // 2. MIGRATION FALLBACK: If no local data exists, check if there is data on the server!
          console.log('No local storage found. Attempting migration from database...');
          let migrated = false;
          try {
            const res = await fetch('/api/stickers');
            if (res.ok) {
              const data = await res.json();
              if (data.stickers && data.stickers.length > 0) {
                // Populate counts map from the database stickers
                const dbStickers = data.stickers as Sticker[];
                dbStickers.forEach(s => {
                  if (s.count > 0) {
                    countsMap[s.code] = s.count;
                  }
                });
                if (Object.keys(countsMap).length > 0) {
                  migrated = true;
                  localStorage.setItem('mari_copa_2026_collection', JSON.stringify(countsMap));
                  console.log('Successfully migrated active database collection to LocalStorage!');
                }
              }
            }
          } catch (error) {
            console.error('Failed to migrate database to local storage:', error);
          }

          // If migration did not find any data (e.g. on Vercel), load our high-fidelity custom default collection!
          if (!migrated) {
            console.log('Migration empty. Loading default real collection progress...');
            countsMap = getDefaultCollection();
            localStorage.setItem('mari_copa_2026_collection', JSON.stringify(countsMap));
          }
        }

        // 3. Map everything into stickers state
        const loadedStickers = staticStickers.map(s => ({
          ...s,
          count: countsMap[s.code] || 0
        })) as Sticker[];

        setStickers(loadedStickers);
        initializeTeamsAndStats(loadedStickers);
      } catch (error) {
        console.error('Error loading album:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeStickers();
  }, []);

  const initializeTeamsAndStats = (currentStickers: Sticker[]) => {
    // 1. Calculate main stats
    const total = currentStickers.length;
    const owned = currentStickers.filter(s => s.count > 0).length;
    const missing = total - owned;
    const repeated = currentStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
    const percentComplete = total > 0 ? Math.round((owned / total) * 100) : 0;

    setStats({ total, owned, missing, repeated, percentComplete });

    // 2. Calculate teams
    const calculatedTeams = staticTeams.map(t => {
      const teamStickers = currentStickers.filter(s => s.team_code === t.code);
      const teamTotal = teamStickers.length;
      const teamOwned = teamStickers.filter(s => s.count > 0).length;
      const teamRepeated = teamStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
      const teamPercent = teamTotal > 0 ? Math.round((teamOwned / teamTotal) * 100) : 0;

      return {
        code: t.code,
        name: t.name,
        flag: t.flag,
        total: teamTotal,
        owned: teamOwned,
        repeated: teamRepeated,
        percent: teamPercent
      };
    });

    const fwcStickers = currentStickers.filter(s => s.team_code === 'FWC');
    const fwcTotal = fwcStickers.length;
    const fwcOwned = fwcStickers.filter(s => s.count > 0).length;
    const fwcRepeated = fwcStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
    const fwcPercent = fwcTotal > 0 ? Math.round((fwcOwned / fwcTotal) * 100) : 0;

    const ccStickers = currentStickers.filter(s => s.team_code === 'CC');
    const ccTotal = ccStickers.length;
    const ccOwned = ccStickers.filter(s => s.count > 0).length;
    const ccRepeated = ccStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
    const ccPercent = ccTotal > 0 ? Math.round((ccOwned / ccTotal) * 100) : 0;

    setTeams([
      { code: 'FWC', name: 'FIFA World Cup', flag: '🏆', total: fwcTotal, owned: fwcOwned, repeated: fwcRepeated, percent: fwcPercent },
      ...calculatedTeams,
      { code: 'CC', name: 'Coca-Cola', flag: '🔴', total: ccTotal, owned: ccOwned, repeated: ccRepeated, percent: ccPercent }
    ]);
  };

  // Synchronous, ultra-fast LocalStorage update
  const updateStickerCount = (code: string, action: 'increment' | 'decrement') => {
    // Find current sticker count
    const targetSticker = stickers.find(s => s.code === code);
    if (!targetSticker) return;

    const currentCount = targetSticker.count;
    let newCount = currentCount;

    if (action === 'increment') {
      newCount = currentCount + 1;
    } else if (action === 'decrement' && currentCount > 0) {
      newCount = currentCount - 1;
    } else {
      return; // No-op if trying to decrement 0
    }

    // 1. Update state
    const updatedStickers = stickers.map(s => {
      if (s.code === code) {
        return { ...s, count: newCount };
      }
      return s;
    });

    setStickers(updatedStickers);
    recalculateStats(updatedStickers);

    // 2. Persist to LocalStorage
    const savedCounts = localStorage.getItem('mari_copa_2026_collection') || '{}';
    try {
      const countsMap = JSON.parse(savedCounts);
      countsMap[code] = newCount;
      localStorage.setItem('mari_copa_2026_collection', JSON.stringify(countsMap));
    } catch (e) {
      console.error('Failed to save to local storage:', e);
    }
  };

  // Recalculations for responsive layout
  const recalculateStats = (currentStickers: Sticker[]) => {
    const total = currentStickers.length;
    const owned = currentStickers.filter(s => s.count > 0).length;
    const missing = total - owned;
    const repeated = currentStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
    const percentComplete = total > 0 ? Math.round((owned / total) * 100) : 0;

    setStats({ total, owned, missing, repeated, percentComplete });

    // Recalculate team percentage progress
    setTeams(prevTeams => prevTeams.map(t => {
      const teamStickers = currentStickers.filter(s => s.team_code === t.code);
      const teamTotal = teamStickers.length;
      const teamOwned = teamStickers.filter(s => s.count > 0).length;
      const teamRepeated = teamStickers.reduce((acc, s) => acc + (s.count > 1 ? s.count - 1 : 0), 0);
      const teamPercent = teamTotal > 0 ? Math.round((teamOwned / teamTotal) * 100) : 0;

      return {
        ...t,
        owned: teamOwned,
        repeated: teamRepeated,
        percent: teamPercent
      };
    }));
  };

  // Reset all sticker counts in album to 0 (explicitly mapping 0s to prevent auto-fill loop)
  const resetAllStickers = () => {
    const emptyCounts: Record<string, number> = {};
    const resetStickers = stickers.map(s => {
      emptyCounts[s.code] = 0;
      return { ...s, count: 0 };
    });
    localStorage.setItem('mari_copa_2026_collection', JSON.stringify(emptyCounts));
    setStickers(resetStickers);
    recalculateStats(resetStickers);
    setIsResetConfirmOpen(false);
  };

  // Export full backup as JSON
  const exportBackup = () => {
    const savedCounts = localStorage.getItem('mari_copa_2026_collection') || '{}';
    const blob = new Blob([savedCounts], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_album_mari_copa2026_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import full backup from JSON (recovering empty 2-byte backups gracefully)
  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        let countsMap = JSON.parse(event.target?.result as string);
        
        // Graceful correction for empty 2-byte backups
        if (Object.keys(countsMap).length === 0) {
          if (confirm('O arquivo de backup carregado está vazio. Deseja carregar o progresso do seu álbum real (573 coladas e 24 repetidas) como padrão?')) {
            countsMap = getDefaultCollection();
          } else {
            return;
          }
        }
        
        localStorage.setItem('mari_copa_2026_collection', JSON.stringify(countsMap));
        
        // Reload state
        const staticStickers = generateStaticStickers();
        const combined = staticStickers.map(s => ({
          ...s,
          count: countsMap[s.code] || 0
        })) as Sticker[];
        
        setStickers(combined);
        initializeTeamsAndStats(combined);
        alert('Backup importado com sucesso!');
      } catch (err) {
        alert('Erro ao carregar o arquivo de backup. Verifique se o arquivo é válido.');
      }
    };
    reader.readAsText(file);
  };

  // Filtered stickers list using useMemo
  const filteredStickers = useMemo(() => {
    return stickers.filter(s => {
      // 1. Team selection filter
      if (selectedTeam !== 'ALL' && s.team_code !== selectedTeam) {
        return false;
      }

      // 2. Status selection filter
      if (statusFilter === 'OWNED' && s.count === 0) return false;
      if (statusFilter === 'MISSING' && s.count > 0) return false;
      if (statusFilter === 'REPEATED' && s.count <= 1) return false;

      // 3. Search query filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const codeMatch = s.code.toLowerCase().includes(query);
        const nameMatch = s.name.toLowerCase().includes(query);
        const teamMatch = s.team_name.toLowerCase().includes(query);
        return codeMatch || nameMatch || teamMatch;
      }

      return true;
    });
  }, [stickers, selectedTeam, statusFilter, searchQuery]);

  // Generate WhatsApp Trade List Text
  const shareText = useMemo(() => {
    const totalRepeated = stickers.filter(s => s.count > 1);
    const totalMissing = stickers.filter(s => s.count === 0);

    let text = `🏆 *MEU ÁLBUM - COPA DO MUNDO 2026* 🏆\n`;
    text += `📊 *Progresso:* ${stats.percentComplete}% completo (${stats.owned}/${stats.total} figurinhas)\n`;
    text += `🔁 *Repetidas para troca:* ${stats.repeated} unidade(s)\n\n`;

    text += `*--- REPETIDAS PARA TROCA ---*\n`;
    if (totalRepeated.length === 0) {
      text += `_Nenhuma figurinha repetida no momento._\n`;
    } else {
      // Group by team
      const repeatedByTeam: Record<string, typeof totalRepeated> = {};
      totalRepeated.forEach(s => {
        if (!repeatedByTeam[s.team_name]) {
          repeatedByTeam[s.team_name] = [];
        }
        repeatedByTeam[s.team_name].push(s);
      });

      Object.entries(repeatedByTeam).forEach(([teamName, list]) => {
        const flag = list[0].flag || '⚽';
        text += `\n${flag} *${teamName}*:\n`;
        list.forEach(s => {
          const reps = s.count - 1;
          text += `  • ${s.code} - ${s.name} ${reps > 1 ? `*(x${reps})*` : ''}\n`;
        });
      });
    }

    text += `\n*--- PRECISO DE / FALTAM ---*\n`;
    if (totalMissing.length === 0) {
      text += `_Álbum completo! Nenhuma figurinha faltando._\n`;
    } else {
      // Group by team
      const missingByTeam: Record<string, typeof totalMissing> = {};
      totalMissing.forEach(s => {
        if (!missingByTeam[s.team_name]) {
          missingByTeam[s.team_name] = [];
        }
        missingByTeam[s.team_name].push(s);
      });

      Object.entries(missingByTeam).forEach(([teamName, list]) => {
        const flag = list[0].flag || '⚽';
        text += `\n${flag} *${teamName}*:\n`;
        // Format codes in a comma separated row for readability
        const codesStr = list.map(s => `${s.code} (${s.name})`).join(', ');
        text += `  • ${codesStr}\n`;
      });
    }

    text += `\n📲 _Gerado pelo Álbum Virtual de Mari Figurinhas_`;
    return text;
  }, [stickers, stats]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Helper to color sticker cards elegantly based on national team
  const getTeamCardStyle = (teamCode: string, isOwned: boolean, isShiny: boolean) => {
    if (!isOwned) {
      return 'border-zinc-800 bg-zinc-900/50 text-zinc-600 opacity-60';
    }

    if (isShiny) {
      return 'shiny-holographic text-black font-semibold border-amber-400 shadow-lg shadow-amber-500/10';
    }

    switch (teamCode) {
      case 'BRA':
        return 'border-emerald-600/30 bg-gradient-to-b from-yellow-950/20 to-emerald-950/40 text-emerald-100 shadow-md shadow-emerald-950/20';
      case 'ARG':
        return 'border-sky-500/30 bg-gradient-to-b from-sky-950/20 to-slate-900/40 text-sky-100 shadow-md shadow-sky-950/20';
      case 'POR':
        return 'border-red-600/30 bg-gradient-to-b from-red-950/20 to-emerald-950/30 text-red-100 shadow-md shadow-red-950/20';
      case 'FRA':
        return 'border-blue-600/30 bg-gradient-to-b from-blue-950/20 to-slate-900/40 text-blue-100 shadow-md shadow-blue-950/20';
      case 'GER':
        return 'border-zinc-500/30 bg-gradient-to-b from-zinc-800/20 to-zinc-950/40 text-zinc-100 shadow-md shadow-zinc-950/20';
      case 'ESP':
        return 'border-red-500/30 bg-gradient-to-b from-red-950/20 to-yellow-950/20 text-yellow-100 shadow-md shadow-red-950/20';
      case 'ITA':
        return 'border-blue-500/30 bg-gradient-to-b from-blue-950/20 to-zinc-950/20 text-blue-100 shadow-md shadow-blue-950/20';
      case 'URU':
        return 'border-sky-600/30 bg-gradient-to-b from-sky-950/10 to-teal-950/30 text-sky-100 shadow-md shadow-teal-950/20';
      case 'MEX':
        return 'border-emerald-700/30 bg-gradient-to-b from-emerald-950/20 to-red-950/10 text-emerald-100 shadow-md shadow-emerald-950/20';
      case 'USA':
        return 'border-blue-600/20 bg-gradient-to-b from-slate-950/20 to-red-950/10 text-slate-100 shadow-md shadow-blue-950/10';
      case 'JPN':
        return 'border-indigo-600/20 bg-gradient-to-b from-indigo-950/20 to-zinc-950/30 text-indigo-100 shadow-md shadow-indigo-950/10';
      default:
        return 'border-zinc-700 bg-zinc-800/40 text-zinc-100';
    }
  };

  // Helper to render printable or previewable checklist
  const renderChecklistContent = (isPrint: boolean) => {
    const textTheme = isPrint ? 'text-black' : 'text-white';
    const subTheme = isPrint ? 'text-zinc-500' : 'text-zinc-400';
    const borderTheme = isPrint ? 'border-zinc-300' : 'border-zinc-800';
    const cardBgTheme = isPrint ? 'bg-zinc-100 border-zinc-300' : 'bg-zinc-900 border-zinc-850';
    
    return (
      <div className={`${isPrint ? 'bg-white text-black' : 'bg-zinc-950 text-white'} p-4 print:p-0 font-sans`}>
        {/* Checklist Document Header */}
        <div className={`border-b-2 ${isPrint ? 'border-black' : 'border-zinc-850'} pb-5 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}>
          <div>
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${textTheme}`}>
              CHECKLIST OFICIAL - MARI FIGURINHAS
            </h2>
            <p className={`${subTheme} text-[10px] uppercase tracking-widest font-bold mt-1`}>
              Copa do Mundo Panini 2026 • Controle Completo
            </p>
          </div>
          
          <div className={`${cardBgTheme} p-3 rounded-lg text-xs flex flex-col gap-1 min-w-[200px]`}>
            <div className="flex justify-between">
              <span className={`${subTheme} font-medium`}>Progresso:</span>
              <span className={`font-bold ${isPrint ? 'text-amber-600' : 'text-amber-400'}`}>{stats.percentComplete}%</span>
            </div>
            <div className="flex justify-between">
              <span className={`${subTheme} font-medium`}>Coladas:</span>
              <span className={`font-bold ${isPrint ? 'text-green-600' : 'text-green-400'}`}>{stats.owned}/{stats.total}</span>
            </div>
            <div className="flex justify-between">
              <span className={`${subTheme} font-medium`}>Repetidas:</span>
              <span className={`font-bold ${isPrint ? 'text-yellow-600' : 'text-yellow-400'}`}>+{stats.repeated}</span>
            </div>
          </div>
        </div>

        {/* Grid of Teams / Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 print:grid-cols-2 print:gap-x-6 print:gap-y-4">
          {(() => {
            const teamsMap: Record<string, { name: string; code: string; stickers: Sticker[] }> = {};
            stickers.forEach(s => {
              if (!teamsMap[s.team_code]) {
                teamsMap[s.team_code] = {
                  name: s.team_name,
                  code: s.team_code,
                  stickers: []
                };
              }
              teamsMap[s.team_code].stickers.push(s);
            });

            const sortedTeamCodes = teams.map(t => t.code);
            
            return sortedTeamCodes.map(teamCode => {
              const teamData = teamsMap[teamCode];
              if (!teamData) return null;

              return (
                <div key={teamCode} className="flex flex-col gap-2 break-inside-avoid page-break-inside-avoid print:mb-2">
                  <div className={`flex items-center gap-2 border-b ${borderTheme} pb-1 mb-1 justify-between`}>
                    <div className="flex items-center gap-1.5">
                      {getFlagUrl(teamCode) ? (
                        <img 
                          src={getFlagUrl(teamCode)!} 
                          className={`w-4.5 h-3 object-cover rounded border ${borderTheme}`} 
                          alt="" 
                        />
                      ) : (
                        <span className="text-sm">🏆</span>
                      )}
                      <span className={`font-extrabold text-sm ${textTheme}`}>
                        {teamData.name}
                      </span>
                    </div>
                    <span className={`text-[10px] font-bold ${subTheme} uppercase`}>
                      {teamCode}
                    </span>
                  </div>

                  <div className="grid grid-cols-10 gap-1.5 print:gap-1">
                    {teamData.stickers.map(s => {
                      const owned = s.count > 0;
                      const repeated = s.count > 1;
                      
                      let bgStyle = isPrint 
                        ? 'bg-zinc-50 border-zinc-200 text-zinc-300' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500';
                        
                      if (owned && !repeated) {
                        bgStyle = isPrint 
                          ? 'bg-green-100 border-green-300 text-green-850 font-bold' 
                          : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400 font-bold';
                      } else if (repeated) {
                        bgStyle = isPrint 
                          ? 'bg-yellow-100 border-yellow-300 text-yellow-850 font-black' 
                          : 'bg-yellow-950/40 border-yellow-500/40 text-yellow-400 font-black';
                      }

                      return (
                        <div 
                          key={s.code} 
                          title={`${s.code} - ${s.name}`}
                          className={`w-full aspect-square text-[10px] rounded border flex flex-col items-center justify-center transition-all ${bgStyle}`}
                        >
                          <span>{s.number}</span>
                          {repeated && <span className="text-[8px] mt-0.5 leading-none">+{s.count - 1}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            });
          })()}
        </div>

        <div className={`mt-8 border-t ${borderTheme} pt-4 flex justify-between items-center text-[10px] ${subTheme}`}>
          <span>Gerado pelo Álbum Virtual de Mari Figurinhas</span>
          <span>{new Date().toLocaleString('pt-BR')}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8 print:p-0 print:m-0 print:max-w-none">
      {/* SCREEN ONLY APP CONTENT (Completely hidden from print flow to avoid duplicate/blank pages!) */}
      <div className="print:hidden flex flex-col gap-8 w-full">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-6 glass-panel p-6 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Trophy className="w-8 h-8 text-zinc-950" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              Mari Figurinhas <span className="text-xs uppercase bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">Copa 2026</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base mt-0.5">
              Álbum Virtual da Copa do Mundo Panini 2026
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-700/10 hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm"
          >
            <Share2 className="w-4.5 h-4.5" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl border border-zinc-700/50 transition-all hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm"
          >
            <Grid className="w-4.5 h-4.5 text-amber-400" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl border border-zinc-700/50 transition-all hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm"
          >
            <Layers className="w-4.5 h-4.5 text-sky-400" />
            <span>Checklist / PDF</span>
          </button>

          <button
            onClick={exportBackup}
            title="Salvar backup completo do álbum"
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl border border-zinc-700/50 transition-all hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm"
          >
            <Sparkles className="w-4.5 h-4.5 text-violet-400 animate-pulse" />
            <span>Salvar Backup</span>
          </button>

          <button
            onClick={() => document.getElementById('backup-import-input')?.click()}
            title="Carregar backup completo do álbum"
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-4 py-2.5 rounded-xl border border-zinc-700/50 transition-all hover:scale-[1.01] active:scale-[0.99] text-xs sm:text-sm"
          >
            <Trophy className="w-4.5 h-4.5 text-indigo-400" />
            <span>Carregar Backup</span>
          </button>
          <input 
            type="file" 
            id="backup-import-input" 
            accept=".json" 
            onChange={importBackup} 
            className="hidden" 
          />
          
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            title="Resetar Álbum"
            className="p-2.5 bg-zinc-800/80 hover:bg-red-950/50 hover:text-red-400 text-zinc-400 border border-zinc-700/50 rounded-xl transition-all"
          >
            <RotateCcw className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* DASHBOARD STATISTICS GRID */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* STATS 1: PROGRESS PERCENT */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between gap-4 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 text-zinc-800/10 group-hover:text-zinc-800/20 transition-all pointer-events-none">
            <TrendingUp className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-zinc-400 font-medium text-sm">Progresso Álbum</span>
            <span className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-semibold">Geral</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl md:text-4xl font-black text-white">{stats.percentComplete}%</span>
              <span className="text-zinc-500 text-xs font-medium">completo</span>
            </div>
            <div className="w-full bg-zinc-800 h-2.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-1000"
                style={{ width: `${stats.percentComplete}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* STATS 2: TOTAL UNIQUE OWNED */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between gap-4 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 text-zinc-800/10 group-hover:text-zinc-800/20 transition-all pointer-events-none">
            <Check className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-zinc-400 font-medium text-sm">Coladas / Tenho</span>
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-semibold">Únicas</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl md:text-4xl font-black text-emerald-400">{stats.owned}</span>
              <span className="text-zinc-500 text-sm">/ {stats.total}</span>
            </div>
            <p className="text-zinc-500 text-xs mt-3">Figurinhas coladas no seu álbum</p>
          </div>
        </div>

        {/* STATS 3: REPEATED STICKERS */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between gap-4 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 text-zinc-800/10 group-hover:text-zinc-800/20 transition-all pointer-events-none">
            <Layers className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-zinc-400 font-medium text-sm">Repetidas</span>
            <span className="p-1.5 bg-amber-500/10 text-yellow-400 rounded-lg text-xs font-semibold">Troca</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl md:text-4xl font-black text-yellow-400">{stats.repeated}</span>
              <span className="text-zinc-500 text-sm">unidades</span>
            </div>
            <p className="text-zinc-500 text-xs mt-3">Prontas para negociar com amigos</p>
          </div>
        </div>

        {/* STATS 4: MISSING STICKERS */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between gap-4 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 text-zinc-800/10 group-hover:text-zinc-800/20 transition-all pointer-events-none">
            <AlertCircle className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-zinc-400 font-medium text-sm">Faltando</span>
            <span className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg text-xs font-semibold">Meta</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl md:text-4xl font-black text-rose-400">{stats.missing}</span>
              <span className="text-zinc-500 text-sm">faltam</span>
            </div>
            <p className="text-zinc-500 text-xs mt-3">Faltam para completar o álbum</p>
          </div>
        </div>
      </section>

      {/* FILTER CONTROLS & SEARCH */}
      <section className="glass-panel p-6 rounded-2xl flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* SEARCH BAR */}
          <div className="lg:col-span-4 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Buscar jogador, código ou seleção..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/50 transition-all text-sm"
            />
          </div>

          {/* STATUS FILTERS */}
          <div className="lg:col-span-8 flex flex-wrap gap-2 justify-start lg:justify-end">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm transition-all ${
                statusFilter === 'ALL'
                  ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/15'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              Todas ({stats.total})
            </button>
            <button
              onClick={() => setStatusFilter('OWNED')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm transition-all ${
                statusFilter === 'OWNED'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              Tenho ({stats.owned})
            </button>
            <button
              onClick={() => setStatusFilter('REPEATED')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm transition-all ${
                statusFilter === 'REPEATED'
                  ? 'bg-yellow-500 text-zinc-950 shadow-md shadow-yellow-500/10'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              Repetidas ({stickers.filter(s => s.count > 1).length})
            </button>
            <button
              onClick={() => setStatusFilter('MISSING')}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm transition-all ${
                statusFilter === 'MISSING'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-500/10'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              Faltam ({stats.missing})
            </button>
          </div>
        </div>

        {/* HORIZONTAL TEAM / COUNTRY TRACK */}
        <div className="flex flex-col gap-2">
          <label className="text-zinc-400 font-medium text-xs uppercase tracking-wider">Filtrar por Seleção / Categoria</label>
          <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 custom-scrollbar -mx-2 px-2">
            <button
              onClick={() => setSelectedTeam('ALL')}
              className={`flex-none flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                selectedTeam === 'ALL'
                  ? 'bg-white text-zinc-950 border-white'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              🌍 Todas as Seleções
            </button>
            
            {teams.map((t) => (
              <button
                key={t.code}
                onClick={() => setSelectedTeam(t.code)}
                className={`flex-none flex flex-col items-start gap-1 px-4 py-2 rounded-xl font-semibold text-sm transition-all border ${
                  selectedTeam === t.code
                    ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-md shadow-amber-500/10'
                    : t.percent === 100 
                      ? 'bg-zinc-900 text-amber-400 border-amber-500/50 hover:bg-zinc-800' 
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-2 w-full justify-between">
                  <span className="flex items-center gap-1.5">
                    {getFlagUrl(t.code) ? (
                      <img 
                        src={getFlagUrl(t.code)!} 
                        className="w-5 h-3.5 object-cover rounded border border-zinc-800" 
                        alt="" 
                      />
                    ) : (
                      <span className="text-lg">{t.flag}</span>
                    )}
                    <span>{t.code}</span>
                  </span>
                  {t.repeated > 0 && (
                    <span className={`text-[10px] px-1 rounded font-bold ${
                      selectedTeam === t.code ? 'bg-zinc-950 text-yellow-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      +{t.repeated}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-1 w-full justify-between mt-0.5">
                  <span className="text-[10px] font-normal opacity-85">
                    {t.owned}/{t.total}
                  </span>
                  <div className="w-10 bg-zinc-800 h-1 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        selectedTeam === t.code ? 'bg-zinc-950' : 'bg-amber-400'
                      }`}
                      style={{ width: `${t.percent}%` }}
                    ></div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* STICKERS GRID GRID */}
      <main className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
            <p className="text-zinc-400 font-medium">Carregando figurinhas do banco de dados...</p>
          </div>
        ) : filteredStickers.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl">
            <AlertCircle className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Nenhuma figurinha encontrada</h3>
            <p className="text-zinc-500 max-w-md mx-auto text-sm">
              Não encontramos figurinhas correspondentes aos filtros selecionados. Tente alterar o termo buscado ou os status das figurinhas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredStickers.map((sticker) => {
              const isOwned = sticker.count > 0;
              const isRepeated = sticker.count > 1;
              const isShiny = sticker.is_shiny;
              const cardStyle = getTeamCardStyle(sticker.team_code, isOwned, isShiny);

              return (
                <div
                  key={sticker.code}
                  className={`glass-card rounded-xl p-3.5 flex flex-col justify-between border min-h-[190px] relative overflow-hidden select-none ${cardStyle} ${
                    isRepeated ? 'gold-pulse-border' : ''
                  }`}
                >
                  {/* Glossy Overlay for Owned/Shiny */}
                  {isOwned && !isShiny && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none"></div>
                  )}

                  {/* Corner Badges */}
                  <div className="flex justify-between items-start w-full relative z-10">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] uppercase font-black px-1.5 py-0.5 rounded ${
                        isShiny 
                          ? 'bg-black text-amber-400' 
                          : isOwned 
                            ? 'bg-white/10 text-white/90' 
                            : 'bg-zinc-800 text-zinc-500'
                      }`}>
                        {sticker.code}
                      </span>
                      {getFlagUrl(sticker.team_code) && (
                        <img 
                          src={getFlagUrl(sticker.team_code)!} 
                          className="w-4.5 h-3 object-cover rounded border border-zinc-900/50 shadow-sm" 
                          alt="" 
                        />
                      )}
                    </div>

                    {/* Shiny Sparkle Indicator */}
                    {isShiny && (
                      <span className="p-1 bg-black rounded-full" title="Especial Brilhante!">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      </span>
                    )}

                    {/* Repeated Badge */}
                    {isRepeated && (
                      <span className="text-[10px] font-bold bg-amber-500 text-zinc-950 px-1.5 py-0.5 rounded shadow shadow-amber-500/10 flex items-center gap-0.5">
                        <Layers className="w-3 h-3" />
                        <span>+{sticker.count - 1} Repetida</span>
                      </span>
                    )}

                    {/* Checked Icon */}
                    {isOwned && !isRepeated && (
                      <span className="p-0.5 bg-emerald-500 text-zinc-950 rounded-full">
                        <Check className="w-3.5 h-3.5 font-bold" />
                      </span>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="my-4 flex flex-col items-center text-center relative z-10">
                    {/* Player Face Silhouette/Flag Placeholder */}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-2.5 transition-all ${
                      isOwned 
                        ? isShiny 
                          ? 'bg-black/30 text-amber-300 border border-amber-300/30' 
                          : 'bg-white/10 text-white border border-white/10' 
                        : 'bg-zinc-950 text-zinc-700 border border-zinc-800/80 border-dashed'
                    }`}>
                      {isShiny ? (
                        <Trophy className="w-7 h-7" />
                      ) : (
                        <span className="text-3xl font-black opacity-80 select-none">
                          {sticker.name.split(' ').pop()?.charAt(0) || '?'}
                        </span>
                      )}
                    </div>

                    <h4 className="font-extrabold text-sm tracking-tight leading-tight line-clamp-1 w-full">
                      {sticker.name}
                    </h4>
                    <p className={`text-[10px] uppercase font-semibold mt-1 tracking-wider opacity-85`}>
                      {sticker.position}
                    </p>
                  </div>

                  {/* Quantity Control Buttons */}
                  <div className="flex justify-between items-center w-full bg-zinc-950/60 backdrop-blur rounded-lg p-1 relative z-10 border border-zinc-850 mt-auto">
                    <button
                      onClick={() => updateStickerCount(sticker.code, 'decrement')}
                      disabled={sticker.count === 0 || updatingCode === sticker.code}
                      className={`p-1.5 rounded-md transition-all ${
                        sticker.count === 0 
                          ? 'text-zinc-800' 
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-900 active:scale-95'
                      }`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    
                    <span className="text-xs font-black text-white px-2">
                      {sticker.count}
                    </span>

                    <button
                      onClick={() => updateStickerCount(sticker.code, 'increment')}
                      disabled={updatingCode === sticker.code}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-amber-400 hover:bg-zinc-900 active:scale-95 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* WHATSAPP SWAP LIST GENERATOR MODAL */}
      {isShareModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
              <div className="flex items-center gap-2.5">
                <Share2 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Gerador de Lista para Troca (WhatsApp)</h3>
              </div>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="text-zinc-500 hover:text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-4">
              <div className="flex gap-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-zinc-400 text-xs">
                <Info className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <p className="leading-relaxed">
                  Esta lista foi formatada especificamente com estilos do WhatsApp (negritos e listas). 
                  Ela separa automaticamente as figurinhas que você tem **repetidas** (para troca) das figurinhas que você **precisa** (faltando).
                </p>
              </div>

              {/* Text Preview Area */}
              <div className="flex-1 flex flex-col gap-2">
                <label className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Visualização do texto:</label>
                <textarea
                  readOnly
                  value={shareText}
                  className="w-full flex-grow min-h-[300px] bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-300 text-xs font-mono focus:outline-none custom-scrollbar leading-relaxed"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-zinc-800 bg-zinc-950 flex justify-between items-center gap-3">
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold text-sm transition-all"
              >
                Fechar
              </button>
              
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-700/10 hover:scale-[1.01]"
              >
                {copiedText ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    <span>Copiar Lista</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl shadow-2xl p-6 flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <Trophy className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Gerenciar Álbum Virtual?</h3>
                <p className="text-zinc-400 text-sm mt-1.5 leading-relaxed font-sans">
                  Escolha uma das opções abaixo para redefinir ou recuperar o progresso do seu álbum:
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <button
                onClick={() => {
                  const defaultCounts = getDefaultCollection();
                  localStorage.setItem('mari_copa_2026_collection', JSON.stringify(defaultCounts));
                  const staticStickers = generateStaticStickers();
                  const combined = staticStickers.map(s => ({
                    ...s,
                    count: defaultCounts[s.code] || 0
                  })) as Sticker[];
                  setStickers(combined);
                  initializeTeamsAndStats(combined);
                  setIsResetConfirmOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-zinc-950 font-black py-3 rounded-xl transition-all shadow-lg shadow-amber-500/10 hover:scale-[1.01] active:scale-[0.99] font-sans text-sm"
              >
                <Trophy className="w-4 h-4" />
                <span>Restaurar Coleção Real (573 Coladas)</span>
              </button>
              
              <div className="flex gap-2.5 mt-2">
                <button
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold text-sm rounded-xl transition-all font-sans"
                >
                  Cancelar
                </button>
                
                <button
                  onClick={resetAllStickers}
                  className="flex-1 py-2.5 bg-rose-950/40 hover:bg-rose-600 border border-rose-900/50 hover:border-rose-500 text-rose-400 hover:text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-rose-500/5 font-sans"
                >
                  Zerar Tudo (0%)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div> {/* Close print:hidden dashboard container */}

      {/* PRINT CHECKLIST / PDF PREVIEW MODAL */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-sky-400" />
                <h3 className="text-lg font-bold text-white">Visualização do Checklist para Impressão</h3>
              </div>
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="text-zinc-500 hover:text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
              {/* Informative Alert */}
              <div className="flex gap-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-zinc-400 text-xs">
                <Info className="w-5 h-5 text-sky-400 flex-shrink-0" />
                <div>
                  <p className="font-bold text-zinc-300">Dica de Impressão / Salvar PDF:</p>
                  <p className="leading-relaxed mt-1">
                    Clique em <strong>"Imprimir / PDF"</strong> para abrir o menu do sistema. Selecione a opção 
                    <strong> "Salvar como PDF"</strong> para gerar um arquivo digital, ou envie diretamente para sua impressora física. 
                    O layout mudará automaticamente para cores claras econômicas para economizar tinta!
                  </p>
                </div>
              </div>

              {/* Document Container Preview */}
              <div className="bg-zinc-950 p-8 rounded-xl border border-zinc-800 text-white font-sans">
                {renderChecklistContent(false)}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-zinc-800 bg-zinc-950 flex justify-between items-center gap-3">
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold text-sm transition-all"
              >
                Fechar Preview
              </button>
              
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-all shadow-md shadow-sky-700/10 hover:scale-[1.01]"
              >
                <span>Imprimir / PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* THE ACTUAL PRINT-ONLY CONTAINER (Zero height on screen, beautifully rendered on print) */}
      <div className="hidden print:block bg-white text-black p-0 m-0 w-full">
        {renderChecklistContent(true)}
      </div>
    </div>
  );
}
