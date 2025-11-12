import React, { useMemo } from 'react';
import { Entry, Contingente, Casa } from '../types';

// --- Normalization Helpers ---

/**
 * Normalizes a betting house name by removing the trailing (BR) suffix,
 * case-insensitively, and trimming whitespace.
 * @param name - The original house name.
 * @returns The normalized house name.
 */
const normalizeHouseName = (name: string): string => {
    if (!name) return '';
    return name.replace(/\s*\(BR\)$/i, '').trim();
};

/**
 * Normalizes a sport name by merging common synonyms or translations.
 * @param sport - The original sport name.
 * @returns The standardized sport name.
 */
const normalizeSportName = (sport: string): string => {
    if (!sport) return '';
    const lowerCaseName = sport.trim().toLowerCase();
    if (lowerCaseName === 'futebol americano' || lowerCaseName === 'am. football') {
        return 'Futebol Americano';
    }
    if (lowerCaseName === 'volleyball' || lowerCaseName === 'voleibol') {
        return 'Voleibol';
    }
    // Return original casing if no match
    return sport.trim();
};

// A generic ranking card component
const RankingCard: React.FC<{ title: string; description: string; data: { name: string; value: string }[]; icon: string }> = ({ title, description, data, icon }) => {
    return (
        <div className="card p-4 flex flex-col">
            <div className="flex items-center mb-3">
                <span className="text-3xl mr-3">{icon}</span>
                <div>
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <p className="text-xs text-gray-400">{description}</p>
                </div>
            </div>
            <div className="flex-grow space-y-2 overflow-y-auto pr-2" style={{maxHeight: '300px'}}>
                {data.length > 0 ? (
                    <ol className="list-decimal list-inside text-gray-300">
                        {data.map((item, index) => (
                            <li key={index} className="flex justify-between items-center text-sm p-1.5 rounded-md hover:bg-gray-800/50">
                                <div className="min-w-0 flex-1 pr-2">
                                    <span className="font-semibold text-white mr-2">{index + 1}.</span>
                                    <span className="truncate" title={item.name}>{item.name}</span>
                                </div>
                                <span className="font-bold text-green-400 whitespace-nowrap">{item.value}</span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="text-center text-gray-500 pt-8">Dados insuficientes.</p>
                )}
            </div>
        </div>
    );
};

// FIX: Defined the StatisticsViewProps interface to provide types for the component's props.
interface StatisticsViewProps {
    entradas: Entry[];
    contingentes: Contingente[];
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ entradas, contingentes }) => {

    const rankings = useMemo(() => {
        // HOTIX: 20 Casas de apostas mais utilizadas
        const houseCounts = new Map<string, number>();
        entradas.forEach(entry => entry.apostas.forEach(aposta => {
            const normalizedName = normalizeHouseName(aposta.casa);
            houseCounts.set(normalizedName, (houseCounts.get(normalizedName) || 0) + 1);
        }));
        const hotixData = Array.from(houseCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([name, count]) => ({ name, value: `${count} entradas` }));

        // REDIX: 20 Casas com Mais Perdas
        const houseLosses = new Map<string, number>();
        const wonEntries = entradas.filter(e => e.status === 'Ganha' && e.vencedor);
        wonEntries.forEach(entry => {
            const normalizedWinner = normalizeHouseName(entry.vencedor!);
            entry.apostas.forEach(aposta => {
                 const normalizedApostaCasa = normalizeHouseName(aposta.casa);
                 if (normalizedApostaCasa.toLowerCase() !== normalizedWinner.toLowerCase()) {
                    houseLosses.set(normalizedApostaCasa, (houseLosses.get(normalizedApostaCasa) || 0) + aposta.stake);
                }
            });
        });
        const redixData = Array.from(houseLosses.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([name, totalStake]) => ({ name, value: `-R$ ${totalStake.toFixed(2)}` }));
            
        // POPX: 20 Esportes Mais Populares
        const sportCounts = new Map<string, number>();
        entradas.forEach(entry => {
            if (entry.sport) {
                const normalizedSport = normalizeSportName(entry.sport);
                sportCounts.set(normalizedSport, (sportCounts.get(normalizedSport) || 0) + 1);
            }
        });
        const popxData = Array.from(sportCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([name, count]) => ({ name, value: `${count} entradas` }));

        // ODDX: 20 Mercados Mais Populares
        const marketCounts = new Map<string, number>();
        entradas.forEach(entry => entry.apostas.forEach(aposta => {
            marketCounts.set(aposta.mercado, (marketCounts.get(aposta.mercado) || 0) + 1);
        }));
        const oddxData = Array.from(marketCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([name, count]) => ({ name, value: `${count} entradas` }));

        // ROIX: 20 Entradas de Maior Percentual de Lucro da Comunidade
        const completedEntriesWithProfit = entradas.filter(
            e => e.status !== 'Pendente' && e.lucroFinal !== undefined && e.investimentoTotal > 0
        );
        const roixData = completedEntriesWithProfit
            .map(entry => {
                const roi = (entry.lucroFinal! / entry.investimentoTotal) * 100;
                return {
                    name: entry.evento,
                    value: `${roi.toFixed(2)}%`,
                    roi: roi
                };
            })
            .sort((a, b) => b.roi - a.roi)
            .slice(0, 20);

        // TOPX: Ranking de reputação de 20 melhores casas de apostas
        const allCasas = contingentes.flatMap(c => c.casas);
        const houseLongevity = new Map<string, { totalDays: number; count: number }>();
        const now = new Date();

        allCasas.forEach(casa => {
            const normalizedName = normalizeHouseName(casa.nome);
            const createdAt = casa.createdAt ? new Date(casa.createdAt) : now;
            let activeMilliseconds = 0;

            if (casa.status === 'ativa') {
                activeMilliseconds = now.getTime() - createdAt.getTime();
            } else {
                // If not active, calculate time from creation until last status change
                const statusLastChanged = casa.statusLastChanged ? new Date(casa.statusLastChanged) : createdAt;
                activeMilliseconds = statusLastChanged.getTime() - createdAt.getTime();
            }

            const activeDays = Math.max(0, activeMilliseconds / (1000 * 60 * 60 * 24));
            
            const current = houseLongevity.get(normalizedName) || { totalDays: 0, count: 0 };
            houseLongevity.set(normalizedName, {
                totalDays: current.totalDays + activeDays,
                count: current.count + 1,
            });
        });

        const topxData = Array.from(houseLongevity.entries())
            .map(([name, data]) => {
                const avgDays = data.count > 0 ? data.totalDays / data.count : 0;
                return {
                    name,
                    value: `${avgDays.toFixed(1)} dias`,
                    avgDays,
                };
            })
            .sort((a, b) => b.avgDays - a.avgDays)
            .slice(0, 20);


        return { hotixData, redixData, popxData, oddxData, roixData, topxData };
    }, [entradas, contingentes]);

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Estatísticas e Rankings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <RankingCard title="HOTIX" description="Top 20 casas de apostas mais utilizadas" data={rankings.hotixData} icon="🔥" />
                <RankingCard title="REDIX" description="Top 20 casas com mais perdas (stake)" data={rankings.redixData} icon="🔻" />
                <RankingCard title="POPX" description="Top 20 esportes mais populares" data={rankings.popxData} icon="⚽" />
                <RankingCard title="ODDX" description="Top 20 mercados mais populares" data={rankings.oddxData} icon="📈" />
                <RankingCard title="ROIX" description="Top 20 entradas com maior ROI" data={rankings.roixData} icon="💸" />
                <RankingCard title="TOPX" description="Ranking de reputação (Média de dias ativa)" data={rankings.topxData} icon="⏳" />
            </div>
        </div>
    );
};