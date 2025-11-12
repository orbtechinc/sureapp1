import React, { useState, useEffect, useMemo } from 'react';
import { Entry, Aposta } from '../types';

type UnsavedEntry = Omit<Entry, 'id' | 'status' | 'createdAt'>;

const houseList = [
    "Bet-Bra SB (BR)", "Apostaganha (BR)", "B1Bet (BR)", "BandBet (BR)", "Bet-Bra (BR)", "Bet365 (BR)", "Bet4 (BR)", "Bet7k (BR)",
    "B2XBET (BR)", "BetBet (BR)", "BetGorillas (BR)", "Cassino (BR)", "Donald (BR)", "Vera (BR)", "Betano (BR)", "Betao (BR)",
    "BravoBet (BR)", "Maxima (BR)", "R7Bet (BR)", "XpBet (BR)", "BetBoom (BR)", "BetDaSorte (BR)", "Afun (BR)", "BetEsporte (BR)",
    "LanceDeSorte (BR)", "Betfair (BR)", "Tradexbr", "Bets (BR)", "Betnacional (BR)", "BetPix365 (BR)", "Betsson (BR)",
    "Betpark (BR)", "SupremaBet (BR)", "Betsul (BR)", "BetWarrior (BR)", "Blaze (BR)", "FlaBet (BR)", "JetBet (BR)", "JonBet (BR)",
    "KingpandaBet (BR)", "PuskasBet (BR)", "BolsaDeAposta (BR)", "Brazino 777 (BR)", "BrBet (BR)", "Betboo (BR)", "Sportingbet (BR)",
    "Betaki (BR)", "Br4bet (BR)", "Jogodeouro (BR)", "MultiBet (BR)", "CasaDeApostas (BR)", "EsporteNetBet (BR)", "EsporteNetSP (BR)",
    "EsporteNetVip (BR)", "EsportesDaSorte (BR)", "HiperBet (BR)", "EstrelaBet (BR)", "F12Bet (BR)", "Betfair SB (BR)",
    "FulltBet (BR)", "GaleraBet (BR)", "Betmgm (BR)", "MarjoSports (BR)", "Mcgames (BR)", "EsportivaBet (BR)", "LotoGreen (BR)",
    "Meridian (BR)", "Mystake (BR)", "9dBet (BR)", "Aposta1 (BR)", "Betfast (BR)", "Faz1Bet (BR)", "TivoBet (BR)", "Wjcasino (BR)",
    "NetBet (BR)", "Novibet (BR)", "Onabet (BR)", "Esporte365 (BR)", "LuckBet (BR)", "Luvabet (BR)", "BigBet (BR)", "LiderBet (BR)",
    "RealsBet (BR)", "SorteOnline (BR)", "Pinnacle (BR)", "PixBet (BR)", "RicoBet (BR)", "Rivalo (BR)", "SeuBet (BR)",
    "SorteNaBet (BR)", "Bateu (BR)", "Betfusion (BR)", "BullsBet (BR)", "SportyBet (BR)", "Stake (BR)", "KTO (BR)", "SuperBet (BR)",
    "H2bet (BR)", "VBet (BR)", "7Games (BR)", "SeguroBet (BR)", "1win (BR)"
].sort();

const initialLine = { id: 1, casa: '', mercado: '', odd: '', isBoosted: false, stake: '' };

export const BpoCalculator: React.FC<{ onSave: (entry: UnsavedEntry) => void; }> = ({ onSave }) => {
    const [eventName, setEventName] = useState('');
    const [bpoType, setBpoType] = useState('Missões');
    const [numOdds, setNumOdds] = useState(2);
    const [boostPercent, setBoostPercent] = useState('');
    const [lines, setLines] = useState([initialLine, { ...initialLine, id: 2 }]);
    const [dutchingIndex, setDutchingIndex] = useState(-1);

    useEffect(() => {
        setLines(currentLines => {
            const newLines = Array.from({ length: numOdds }, (_, i) => currentLines[i] || { ...initialLine, id: Date.now() + i });
            return newLines;
        });
        setDutchingIndex(-1);
    }, [numOdds]);
    
    const handleLineChange = (index, field, value) => {
        setLines(currentLines => {
            const newLines = [...currentLines];
            newLines[index] = { ...newLines[index], [field]: value };
            return newLines;
        });
    };

    const calculationResults = useMemo(() => {
        const boostMultiplier = 1 + (parseFloat(boostPercent) / 100 || 0);
        let pTotal = 0;
        let allOddsValid = true;

        const processedLines = lines.map(line => {
            const originalOdd = parseFloat(line.odd) || 0;
            const finalOdd = (line.isBoosted && originalOdd > 0) ? (originalOdd * boostMultiplier) : originalOdd;
            const stake = parseFloat(line.stake) || 0;
            if (finalOdd > 1) pTotal += (1 / finalOdd);
            else if (finalOdd !== 0) allOddsValid = false;
            return { ...line, finalOdd, stake };
        });

        if (!allOddsValid) return { error: 'Odds Inválidas' };

        let totalStake = 0;
        let calculatedStakes = processedLines.map(l => l.stake);

        if (dutchingIndex !== -1) {
            const referenceLine = processedLines[dutchingIndex];
            if (referenceLine.finalOdd <= 0) return { error: 'Odd de Referência Inválida' };
            const targetReturn = referenceLine.stake * referenceLine.finalOdd;
            calculatedStakes = processedLines.map(line => line.finalOdd <= 0 ? 0 : targetReturn / line.finalOdd);
            totalStake = calculatedStakes.reduce((acc, stake) => acc + stake, 0);
        } else {
            totalStake = processedLines.reduce((acc, line) => acc + line.stake, 0);
        }

        if (totalStake === 0) return { totalStake: 0, minProfit: 0, roi: 0, pTotal, lineProfits: lines.map(() => 0), calculatedStakes: lines.map(() => 0) };
        
        let minProfit = Infinity;
        const lineProfits = calculatedStakes.map((stake, i) => {
            const odd = processedLines[i].finalOdd;
            let profit = (stake * odd) - totalStake;
            if (odd <= 1 && stake > 0) profit = -totalStake;
            minProfit = Math.min(minProfit, profit);
            return profit;
        });
        
        const roi = (totalStake > 0) ? (minProfit / totalStake) * 100 : 0;
        return { totalStake, minProfit, roi, pTotal, lineProfits, calculatedStakes };
    }, [lines, boostPercent, dutchingIndex]);

    const handleTriggerAssignment = () => {
        if (!eventName) return alert('Por favor, insira um nome para o Evento/Promoção.');
        if (calculationResults.error || !calculationResults.totalStake || calculationResults.totalStake <= 0) return alert('Não é possível salvar uma entrada com investimento R$ 0,00 ou odds inválidas.');
        
        try {
            const apostas: Aposta[] = lines.map((line, i) => {
                if (!line.casa) throw new Error(`Por favor, selecione uma casa para a Aposta ${i + 1}.`);
                return {
                    casa: line.casa,
                    mercado: line.mercado || `Mercado ${i+1}`,
                    odd: parseFloat(line.odd) || 0,
                    isBoosted: line.isBoosted,
                    stake: calculationResults.calculatedStakes[i],
                    lucro: `R$ ${calculationResults.lineProfits[i].toFixed(2)}`,
                    lucroNum: calculationResults.lineProfits[i],
                };
            });

            const entryData: UnsavedEntry = {
                source: 'BPO',
                evento: eventName,
                tipoBPO: bpoType as any,
                roiGeral: `R$ ${calculationResults.minProfit.toFixed(2)} (${calculationResults.roi.toFixed(2)}%)`,
                investimentoTotal: calculationResults.totalStake,
                apostas,
            };
            
            onSave(entryData);
            setEventName('');
        } catch (error: any) {
            alert(`Erro ao preparar entrada: ${error.message}`);
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputGroup label="Nome do Evento / Promoção"><input type="text" value={eventName} onChange={e => setEventName(e.target.value)} className="input-text" placeholder="Ex: Missão Semanal Betano" /></InputGroup>
                <InputGroup label="Tipo de B&P"><select value={bpoType} onChange={e => setBpoType(e.target.value)} className="input-select"><option>Missões</option><option>SuperOdd</option><option>Cashback</option></select></InputGroup>
                <InputGroup label="Número de Odds"><select value={numOdds} onChange={e => setNumOdds(Number(e.target.value))} className="input-select">{Array.from({ length: 9 }, (_, i) => i + 2).map(n => <option key={n} value={n}>{n}</option>)}</select></InputGroup>
                <InputGroup label="Aumento de Odd (%)"><input type="number" value={boostPercent} onChange={e => setBoostPercent(e.target.value)} className="input-text" placeholder="Ex: 30" /></InputGroup>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-3">
                    {/* Header */}
                    <div className="hidden md:grid grid-cols-12 gap-2 text-sm font-medium text-gray-400 px-2">
                        <span className="col-span-2">Casa</span><span className="col-span-2">Mercado</span><span className="col-span-2">Odd</span>
                        <span className="col-span-1 text-center" title="Aumentada">A</span><span className="col-span-2">Aposta</span>
                        <span className="col-span-1 text-center flex items-center justify-center space-x-1" title="Balancear">B <button onClick={() => setDutchingIndex(-1)} title="Limpar" className={`text-red-500 hover:text-red-400 ${dutchingIndex === -1 ? 'hidden' : ''}`}>&times;</button></span>
                        <span className="col-span-2 text-right">Lucro</span>
                    </div>
                    {/* Lines */}
                    {lines.map((line, i) => (
                         <div key={line.id} className="grid grid-cols-6 md:grid-cols-12 gap-2 items-center border-t border-gray-700/50 pt-3 md:border-none md:pt-0">
                            {/* Mobile Labels (hidden on md and up) */}
                            <label className="col-span-3 md:hidden text-sm text-gray-400">Casa / Mercado</label>
                            <label className="col-span-3 md:hidden text-sm text-gray-400">Odd / Stake</label>

                            {/* Inputs */}
                            <select value={line.casa} onChange={e => handleLineChange(i, 'casa', e.target.value)} className="input-select col-span-3 md:col-span-2"><option value="">Selecione...</option>{houseList.map(h => <option key={h} value={h}>{h}</option>)}</select>
                            <input type="text" value={line.mercado} onChange={e => handleLineChange(i, 'mercado', e.target.value)} placeholder="Mercado" className="input-text col-span-3 md:col-span-2" />
                            <input type="number" value={line.odd} onChange={e => handleLineChange(i, 'odd', e.target.value)} placeholder="Odd" className="input-text col-span-2 md:col-span-2" />
                            
                            <div className="col-span-1 flex justify-center items-center">
                                <input type="checkbox" checked={line.isBoosted} onChange={e => handleLineChange(i, 'isBoosted', e.target.checked)} className="h-5 w-5 rounded bg-gray-900-custom border-gray-700-custom text-yellow-500 focus:ring-yellow-500" title="Odd Aumentada"/>
                            </div>

                            <input type="number" value={(dutchingIndex !== -1 && dutchingIndex !== i) ? calculationResults.calculatedStakes?.[i]?.toFixed(2) ?? '' : line.stake} onChange={e => handleLineChange(i, 'stake', e.target.value)} placeholder="Aposta" className={`input-text col-span-2 md:col-span-2 ${dutchingIndex !== -1 && dutchingIndex !== i ? 'bg-gray-700/50' : ''}`} disabled={dutchingIndex !== -1 && dutchingIndex !== i} />
                            
                            <div className="col-span-1 flex justify-center items-center">
                                <input type="radio" name={`dutching-radio-${line.id}`} checked={dutchingIndex === i} onChange={() => setDutchingIndex(i)} className="h-5 w-5 bg-gray-900-custom border-gray-700-custom text-green-500 focus:ring-green-500" title="Balancear" />
                            </div>

                             {/* Mobile Label */}
                            <label className="col-span-6 md:hidden text-sm text-gray-400 text-center mt-2">Lucro</label>
                            <span className={`col-span-6 md:col-span-2 text-lg font-bold text-center md:text-right md:pr-2 ${calculationResults.lineProfits?.[i] < 0 ? 'text-red-400' : 'text-green-400'}`}>{calculationResults.error ? '---' : `R$ ${calculationResults.lineProfits?.[i]?.toFixed(2) ?? '0.00'}`}</span>
                        </div>
                    ))}
                </div>
                <div className="lg:col-span-1"><div className="bg-gray-900-custom border border-gray-700-custom rounded-lg p-4 space-y-3 sticky top-8">
                    <h3 className="text-lg font-semibold text-white text-center mb-2">Resultados</h3>
                    <ResultRow label="Lucro / ROI (Pior Cenário)" value={calculationResults.error ? <span className="text-red-400">{calculationResults.error}</span> : `R$ ${calculationResults.minProfit?.toFixed(2) ?? '0.00'} (${calculationResults.roi?.toFixed(2) ?? '0.00'}%)`} valueColor={!calculationResults.error && calculationResults.minProfit >= 0 ? 'text-green-300' : 'text-red-400'} isPrimary />
                    <ResultRow label="Aposta Total" value={`R$ ${calculationResults.totalStake?.toFixed(2) ?? '0.00'}`} />
                    <div className="pt-4 border-t border-gray-700 text-center"><span className="text-sm text-gray-400">Total Implícito: {calculationResults.error ? '---' : `${(calculationResults.pTotal * 100).toFixed(2)}%`}</span></div>
                </div></div>
            </div>
            <div className="mt-8 pt-6 border-t border-gray-700-custom">
                <button onClick={handleTriggerAssignment} className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-md hover:bg-purple-700 transition duration-300 ease-in-out disabled:bg-purple-800 disabled:cursor-not-allowed" disabled={!!calculationResults.error || !calculationResults.totalStake || calculationResults.totalStake <= 0}>
                    Calcular e Atribuir Entrada
                </button>
            </div>
        </div>
    );
};

const InputGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (<div><label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>{children}</div>);
const ResultRow: React.FC<{ label: string; value: React.ReactNode; valueColor?: string; isPrimary?: boolean }> = ({ label, value, valueColor = 'text-white', isPrimary = false }) => (<div className={`flex justify-between items-center p-3 rounded-md ${isPrimary ? 'bg-green-900/50' : 'bg-gray-700/50'}`}><span className={`font-medium ${isPrimary ? 'text-green-300' : 'text-gray-300'}`}>{label}</span><span className={`text-xl font-bold ${valueColor}`}>{value}</span></div>);