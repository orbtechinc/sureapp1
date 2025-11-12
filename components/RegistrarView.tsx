import React, { useState } from 'react';
import { BpoCalculator } from './BpoCalculator';
import { UnsavedEntry, Aposta } from '../types';

interface RegistrarViewProps {
    onSaveEntry: (entry: UnsavedEntry) => void;
}

// Sub-component for a tab button
const SubTabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors duration-200 ${
            isActive ? 'border-green-400 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'
        }`}
    >
        {label}
    </button>
);

export const RegistrarView: React.FC<RegistrarViewProps> = ({ onSaveEntry }) => {
    const [activeSubTab, setActiveSubTab] = useState<'bpo' | 'surebet' | 'greensure'>('bpo');
    const [surebetText, setSurebetText] = useState('');
    const [greenSureText, setGreenSureText] = useState('');
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const showMessage = (text: string, type: 'success' | 'error') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 4000);
    };

    // --- PARSERS ---

    const parseSurebetText = (text: string): UnsavedEntry => {
        const lines = text.trim().split('\n').filter(line => line.trim() !== '');
        if (lines.length < 4) throw new Error("Texto incompleto. Pelo menos 4 linhas são esperadas.");
        
        const cleanVal = (str: string) => parseFloat(str.replace(',', '.'));
        
        const line1 = lines[0].split('\t').filter(Boolean);
        if (line1.length < 3) throw new Error("Formato da Linha 1 (Evento) inválido.");
        const evento = line1[1];
        const sportRaw = line1[2] || '';
        const sport = sportRaw.split('/')[0].trim();
        
        const line2 = lines[1].split('\t').filter(Boolean);
        if (line2.length < 7) throw new Error("Formato da Linha 2 (Casa 1) inválido.");
        const roi = line2[9].trim();
        
        const aposta1: Aposta = {
            casa: line2[0].trim(),
            mercado: line2[1].trim(),
            odd: cleanVal(line2[2]),
            stake: cleanVal(line2[5]),
            lucroNum: cleanVal(line2[8]),
        };

        const line3 = lines[2].split('\t').filter(Boolean);
        if (line3.length < 7) throw new Error("Formato da Linha 3 (Casa 2) inválido.");
        const aposta2: Aposta = {
            casa: line3[0].trim(),
            mercado: line3[1].trim(),
            odd: cleanVal(line3[2]),
            stake: cleanVal(line3[5]),
            lucroNum: cleanVal(line3[8]),
        };

        const line4 = lines[3].split('\t').filter(Boolean);
        if (line4.length < 1) throw new Error("Formato da Linha 4 (Total) inválido.");
        const investimentoTotal = cleanVal(line4[0]);

        if (isNaN(aposta1.stake) || isNaN(aposta2.stake) || isNaN(investimentoTotal)) {
            throw new Error("Não foi possível ler os valores financeiros. Verifique o formato do texto.");
        }

        return {
            source: 'Surebet',
            evento,
            sport,
            investimentoTotal,
            roiGeral: roi,
            apostas: [aposta1, aposta2],
        };
    };

    const parseGreenSureText = (text: string): UnsavedEntry => {
        const lines = text.trim().split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) throw new Error("Formato GreenSure inválido. Cole as duas linhas de aposta.");

        const parseGreenSureLine = (lineText: string) => {
            const parts = lineText.split('\t').map(p => p.trim());
            if (parts.length < 11) throw new Error(`Formato da linha GreenSure inválido (Colunas: ${parts.length})`);
            const cleanValue = (str: string) => {
                if (!str) return 0;
                return parseFloat(str.replace('R$', '').replace(/\./g, '').replace(',', '.').trim());
            };
            return {
                sport: parts[2],
                evento: parts[3],
                casa: parts[4],
                mercado: parts[5],
                odd: parseFloat(parts[6].replace(',', '.')),
                stake: cleanValue(parts[7]),
                roi: parts[8],
            };
        };

        const data1 = parseGreenSureLine(lines[0]);
        const data2 = parseGreenSureLine(lines[1]);
        
        const investimentoTotal = data1.stake + data2.stake;
        const retornoBruto1 = data1.stake * data1.odd;
        const retornoBruto2 = data2.stake * data2.odd;
        
        const aposta1: Aposta = { ...data1, lucroNum: retornoBruto1 - investimentoTotal };
        const aposta2: Aposta = { ...data2, lucroNum: retornoBruto2 - investimentoTotal };

        return {
            source: 'GreenSure',
            evento: data1.evento,
            sport: data1.sport,
            investimentoTotal: investimentoTotal,
            roiGeral: data1.roi,
            apostas: [aposta1, aposta2],
        };
    };

    // --- Handlers ---
    const handleScanSurebet = () => {
        setMessage(null);
        if (!surebetText.trim()) return showMessage("O campo de texto está vazio.", 'error');
        try {
            const entryData = parseSurebetText(surebetText);
            onSaveEntry(entryData);
            setSurebetText(''); // Clear on success
        } catch (error: any) {
            console.error("Erro no Parse (Surebet):", error.message);
            showMessage(`Erro (Surebet): ${error.message}`, 'error');
        }
    };

    const handleScanGreenSure = () => {
        setMessage(null);
        if (!greenSureText.trim()) return showMessage("O campo de texto está vazio.", 'error');
        try {
            const entryData = parseGreenSureText(greenSureText);
            onSaveEntry(entryData);
            setGreenSureText(''); // Clear on success
        } catch (error: any) {
            console.error("Erro no Parse (GreenSure):", error.message);
            showMessage(`Erro (GreenSure): ${error.message}`, 'error');
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Registrar Nova Entrada</h2>

            <div className="border-b border-gray-700">
                <div className="flex space-x-2">
                    <SubTabButton label="B&P (Calculadora)" isActive={activeSubTab === 'bpo'} onClick={() => setActiveSubTab('bpo')} />
                    <SubTabButton label="Scanner Surebet" isActive={activeSubTab === 'surebet'} onClick={() => setActiveSubTab('surebet')} />
                    <SubTabButton label="Scanner GreenSure" isActive={activeSubTab === 'greensure'} onClick={() => setActiveSubTab('greensure')} />
                </div>
            </div>

            {message && (
                <div className={`p-3 rounded-md text-sm font-semibold text-center ${message.type === 'error' ? 'bg-red-900/50 text-red-300' : 'bg-green-900/50 text-green-300'}`}>
                    {message.text}
                </div>
            )}

            <div className="card p-4 md:p-6">
                {activeSubTab === 'bpo' && <BpoCalculator onSave={onSaveEntry} />}
                
                {activeSubTab === 'surebet' && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-white">Scanner Surebet</h3>
                        <textarea 
                            value={surebetText}
                            onChange={(e) => setSurebetText(e.target.value)}
                            rows={8} 
                            className="w-full p-3 bg-gray-900-custom border border-gray-700-custom rounded-md text-gray-200 focus:ring-2 focus:ring-green-500 focus:outline-none font-mono"
                            placeholder="Cole aqui o bloco de texto copiado do Surebet..."
                        ></textarea>
                        <button 
                            onClick={handleScanSurebet}
                            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 transition duration-300 ease-in-out"
                        >
                            Escanear e Atribuir Entrada (Surebet)
                        </button>
                    </div>
                )}

                {activeSubTab === 'greensure' && (
                     <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-white">Scanner GreenSure</h3>
                        <textarea 
                            value={greenSureText}
                            onChange={(e) => setGreenSureText(e.target.value)}
                            rows={8} 
                            className="w-full p-3 bg-gray-900-custom border border-gray-700-custom rounded-md text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                            placeholder="Cole aqui as duas linhas de aposta do GreenSure..."
                        ></textarea>
                        <button 
                            onClick={handleScanGreenSure}
                            className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-md hover:bg-green-700 transition duration-300 ease-in-out"
                        >
                            Escanear e Atribuir Entrada (GreenSure)
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};