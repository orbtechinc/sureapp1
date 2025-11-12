import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Contingente, Casa, CasaStatus } from '../types';
import { PlusIcon, EyeIcon, EyeSlashIcon } from './Icons';

// --- Betting House URL Map ---
const normalizeHouseNameForLink = (name: string): string => {
    if (!name) return '';
    // Removes "(BR)", trims whitespace, and converts to lowercase for a reliable key
    return name.replace(/\s*\(BR\)$/i, '').trim().toLowerCase();
};

const houseUrlMap: Record<string, string> = {
    [normalizeHouseNameForLink('1win')]: 'https://1win.com/',
    [normalizeHouseNameForLink('7Games')]: 'https://7games.bet/',
    [normalizeHouseNameForLink('9dBet')]: 'https://9dbet.com/',
    [normalizeHouseNameForLink('Afun')]: 'https://afun.com/',
    [normalizeHouseNameForLink('Aposta1')]: 'https://aposta1.com/',
    [normalizeHouseNameForLink('Apostaganha')]: 'https://apostaganha.bet/',
    [normalizeHouseNameForLink('B1Bet')]: 'https://b1.bet/',
    [normalizeHouseNameForLink('B2XBET')]: 'https://b2xbet.com/',
    [normalizeHouseNameForLink('BandBet')]: 'https://band.bet/',
    [normalizeHouseNameForLink('Bateu')]: 'https://bateubet.com/',
    [normalizeHouseNameForLink('Bet-Bra')]: 'https://betbra.com/',
    [normalizeHouseNameForLink('Bet-Bra SB')]: 'https://betbra.com/',
    [normalizeHouseNameForLink('Bet365')]: 'https://www.bet365.com/',
    [normalizeHouseNameForLink('Bet7k')]: 'https://bet7k.com/',
    [normalizeHouseNameForLink('Betaki')]: 'https://betaki.com/',
    [normalizeHouseNameForLink('Betano')]: 'https://betano.com/',
    [normalizeHouseNameForLink('Betboom')]: 'https://betboom.com/',
    [normalizeHouseNameForLink('BetDaSorte')]: 'https://betdasorte.com/',
    [normalizeHouseNameForLink('BetEsporte')]: 'https://betesporte.com/',
    [normalizeHouseNameForLink('Betfair')]: 'https://www.betfair.com/br',
    [normalizeHouseNameForLink('Betfair SB')]: 'https://www.betfair.com/br',
    [normalizeHouseNameForLink('Betfast')]: 'https://betfast.io/',
    [normalizeHouseNameForLink('Betfusion')]: 'https://betfusion.com/',
    [normalizeHouseNameForLink('BetGorillas')]: 'https://betgorillas.com/',
    [normalizeHouseNameForLink('Betmgm')]: 'https://sports.br.betmgm.com/',
    [normalizeHouseNameForLink('Betnacional')]: 'https://betnacional.com/',
    [normalizeHouseNameForLink('Betpark')]: 'https://betpark.io/',
    [normalizeHouseNameForLink('BetPix365')]: 'https://betpix365.com/',
    [normalizeHouseNameForLink('Betsson')]: 'https://www.betsson.com/br',
    [normalizeHouseNameForLink('Betsul')]: 'https://www.betsul.com/',
    [normalizeHouseNameForLink('BetWarrior')]: 'https://betwarrior.bet/',
    [normalizeHouseNameForLink('BigBet')]: 'https://bigbet.com/',
    [normalizeHouseNameForLink('Blaze')]: 'https://blaze.com/',
    [normalizeHouseNameForLink('BolsaDeAposta')]: 'https://bolsadeaposta.com/',
    [normalizeHouseNameForLink('Br4bet')]: 'https://br4bet.com/',
    [normalizeHouseNameForLink('BravoBet')]: 'https://bravobet.com/',
    [normalizeHouseNameForLink('Brazino 777')]: 'https://brazino777.com/',
    [normalizeHouseNameForLink('BrBet')]: 'https://brbet.com/',
    [normalizeHouseNameForLink('BullsBet')]: 'https://bullsbet.com/',
    [normalizeHouseNameForLink('CasaDeApostas')]: 'https://www.casadeapostas.com/',
    [normalizeHouseNameForLink('Esporte365')]: 'https://esporte365.com/',
    [normalizeHouseNameForLink('EsporteNetBet')]: 'https://esporte-net.com/',
    [normalizeHouseNameForLink('EsporteNetSP')]: 'https://esporte-net.com/',
    [normalizeHouseNameForLink('EsporteNetVip')]: 'https://esporte-net.com/',
    [normalizeHouseNameForLink('EsportesDaSorte')]: 'https://www.esportesdasorte.com/',
    [normalizeHouseNameForLink('EsportivaBet')]: 'https://esportiva.bet/',
    [normalizeHouseNameForLink('EstrelaBet')]: 'https://estrelabet.com/',
    [normalizeHouseNameForLink('F12Bet')]: 'https://f12.bet/',
    [normalizeHouseNameForLink('Faz1Bet')]: 'https://faz1bet.com/',
    [normalizeHouseNameForLink('GaleraBet')]: 'https://galera.bet/',
    [normalizeHouseNameForLink('H2bet')]: 'https://h2bet.com/',
    [normalizeHouseNameForLink('JetBet')]: 'https://jetbet.com.br/',
    [normalizeHouseNameForLink('Jogodeouro')]: 'https://jogodeouro.com/',
    [normalizeHouseNameForLink('JonBet')]: 'https://jonbet.com/',
    [normalizeHouseNameForLink('KTO')]: 'https://www.kto.com/',
    [normalizeHouseNameForLink('LanceDeSorte')]: 'https://lancedasorte.bet/',
    [normalizeHouseNameForLink('LiderBet')]: 'https://liderbet.com/',
    [normalizeHouseNameForLink('LotoGreen')]: 'https://lotogreen.com/',
    [normalizeHouseNameForLink('LuckBet')]: 'https://luckbet.com.br/',
    [normalizeHouseNameForLink('Luvabet')]: 'https://luvabet.com/',
    [normalizeHouseNameForLink('MarjoSports')]: 'https://www.marjosports.com.br/',
    [normalizeHouseNameForLink('Mcgames')]: 'https://mcgames.bet/',
    [normalizeHouseNameForLink('Meridian')]: 'https://meridianbet.br.com/',
    [normalizeHouseNameForLink('Mystake')]: 'https://mystake.com/',
    [normalizeHouseNameForLink('NetBet')]: 'https://www.netbet.com/',
    [normalizeHouseNameForLink('Novibet')]: 'https://br.novibet.com/',
    [normalizeHouseNameForLink('Onabet')]: 'https://onabet.com/',
    [normalizeHouseNameForLink('Pinnacle')]: 'https://www.pinnacle.com/',
    [normalizeHouseNameForLink('PixBet')]: 'https://pixbet.com/',
    [normalizeHouseNameForLink('PuskasBet')]: 'https://puskas.bet/',
    [normalizeHouseNameForLink('R7Bet')]: 'https://r7.bet/',
    [normalizeHouseNameForLink('RealsBet')]: 'https://realsbet.com/',
    [normalizeHouseNameForLink('RicoBet')]: 'https://ricobet.com/',
    [normalizeHouseNameForLink('Rivalo')]: 'https://www.rivalo.com/',
    [normalizeHouseNameForLink('SeguroBet')]: 'https://segurobet.com/',
    [normalizeHouseNameForLink('SeuBet')]: 'https://seubet.com/',
    [normalizeHouseNameForLink('SorteNaBet')]: 'https://sortenabet.com/',
    [normalizeHouseNameForLink('Sportingbet')]: 'https://www.sportingbet.com/',
    [normalizeHouseNameForLink('SportyBet')]: 'https://www.sportybet.com/',
    [normalizeHouseNameForLink('Stake')]: 'https://stake.com/',
    [normalizeHouseNameForLink('SuperBet')]: 'https://superbet.com/',
    [normalizeHouseNameForLink('TivoBet')]: 'https://tivobet.com/',
    [normalizeHouseNameForLink('Tradexbr')]: 'https://tradexbr.com/',
    [normalizeHouseNameForLink('VBet')]: 'https://vbet.com/',
    [normalizeHouseNameForLink('Vera')]: 'https://www.verajohn.com/',
    [normalizeHouseNameForLink('Wjcasino')]: 'https://wjcasino.com/',
    [normalizeHouseNameForLink('XpBet')]: 'https://xpbet.com/',
    [normalizeHouseNameForLink('Betboo')]: 'https://www.betboo.com/',
};

const getHouseUrl = (name: string): string | undefined => {
    return houseUrlMap[normalizeHouseNameForLink(name)];
};


interface CasasApostasViewProps {
    activeContingente: Contingente | null;
    contingentes: Contingente[];
    onCasaUpdate: (contingenteId: string, updatedCasas: Casa[]) => void;
    onBalanceCasa: (contingente: Contingente, casa: Casa) => void;
    onFreeBet: (contingenteId: string, casa: Casa, amount: number) => void;
}

const houseNameList = [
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

export const CasasApostasView: React.FC<CasasApostasViewProps> = ({ activeContingente, contingentes, onCasaUpdate, onBalanceCasa, onFreeBet }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [casaToEdit, setCasaToEdit] = useState<Casa | null>(null);
    const [isFreeBetInputOpen, setIsFreeBetInputOpen] = useState<string | null>(null);
    const [freeBetValue, setFreeBetValue] = useState('');
    const [selectedContingenteId, setSelectedContingenteId] = useState<string | null>(activeContingente?.id || (contingentes.length > 0 ? contingentes[0].id : null));

    useEffect(() => {
        // Ensure a valid profile is always selected if possible
        const selectedExists = contingentes.some(c => c.id === selectedContingenteId);
        if (!selectedExists && contingentes.length > 0) {
            setSelectedContingenteId(contingentes[0].id);
        } else if (contingentes.length === 0) {
            setSelectedContingenteId(null);
        }
    }, [contingentes, selectedContingenteId]);

    const selectedContingente = contingentes.find(c => c.id === selectedContingenteId);

    const sortedCasas = useMemo(() => {
        if (!selectedContingente) return [];
        const statusOrder: Record<CasaStatus, number> = { 'ativa': 1, 'em_verificacao': 2, 'limitada': 3, 'inativa': 4 };
        return [...selectedContingente.casas].sort((a, b) => {
            const statusDiff = statusOrder[a.status] - statusOrder[b.status];
            if (statusDiff !== 0) return statusDiff;
            return b.saldo - a.saldo;
        });
    }, [selectedContingente]);

    const handleSave = (casaData: Casa) => {
        if (!selectedContingente) return;
        const newCasas = casaToEdit
            ? selectedContingente.casas.map(c => c.id === casaData.id ? casaData : c)
            : [...selectedContingente.casas, casaData];
        onCasaUpdate(selectedContingente.id, newCasas);
        setIsModalOpen(false);
        setCasaToEdit(null);
    };
    
    const handleSaveFreeBet = (casa: Casa) => {
        if (!selectedContingente) return;
        const amount = parseFloat(freeBetValue);
        if (!isNaN(amount) && amount > 0) {
            onFreeBet(selectedContingente.id, casa, amount);
        }
        setIsFreeBetInputOpen(null);
        setFreeBetValue('');
    };
    
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
                <h2 className="text-xl font-semibold text-white">Casas de Apostas</h2>
                <button onClick={() => { setCasaToEdit(null); setIsModalOpen(true); }} className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 text-sm"><PlusIcon /><span>Adicionar Casa</span></button>
            </div>
            
            <div className="flex space-x-1 border-b border-gray-700 flex-wrap -mx-4 px-4 sm:-mx-6 sm:px-6">
                 {contingentes.map(c => (
                    <button key={c.id} onClick={() => setSelectedContingenteId(c.id)} className={`py-2 px-3 text-sm font-medium border-b-2 transition-colors duration-200 ${selectedContingenteId === c.id ? 'border-green-400 text-white' : 'border-transparent text-gray-400 hover:text-white'}`}>
                        {c.nome}
                    </button>
                ))}
            </div>

            {!selectedContingente ? (
                 <div className="card p-6 text-center text-gray-400">Selecione ou crie um Perfil para gerenciar as casas de apostas.</div>
            ) : sortedCasas.length === 0 ? (
                <div className="card p-6 text-center text-gray-400">Nenhuma casa cadastrada para o perfil <span className="font-bold text-white">{selectedContingente.nome}</span>.</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {sortedCasas.map(casa => (
                        <CasaCard 
                            key={casa.id} 
                            casa={casa}
                            onEdit={() => { setCasaToEdit(casa); setIsModalOpen(true); }}
                            onBalance={() => onBalanceCasa(selectedContingente, casa)}
                            isFreeBetOpen={isFreeBetInputOpen === casa.id}
                            onFreeBetClick={() => setIsFreeBetInputOpen(casa.id)}
                            onFreeBetSave={() => handleSaveFreeBet(casa)}
                            onFreeBetCancel={() => setIsFreeBetInputOpen(null)}
                            freeBetValue={freeBetValue}
                            onFreeBetValueChange={setFreeBetValue}
                        />
                    ))}
                </div>
            )}
            {selectedContingente && <CasaModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} casaToEdit={casaToEdit} existingCasas={selectedContingente.casas} />}
            {/* FIX: Replaced unsupported <style jsx> with a standard <style> tag to fix TypeScript compilation error. Styles are now global. */}
            <style>{`
                .btn-action-sm { padding: 4px 8px; border-radius: 0.25rem; font-weight: 600; font-size: 0.75rem; color: white; transition: background-color 0.2s; }
                .btn-action-sm:hover { filter: brightness(1.1); }
            `}</style>
        </div>
    );
};

interface CasaCardProps {
    casa: Casa;
    onEdit: () => void;
    onBalance: () => void;
    isFreeBetOpen: boolean;
    onFreeBetClick: () => void;
    onFreeBetSave: () => void;
    onFreeBetCancel: () => void;
    freeBetValue: string;
    onFreeBetValueChange: (value: string) => void;
}

const CasaCard: React.FC<CasaCardProps> = ({ casa, onEdit, onBalance, isFreeBetOpen, onFreeBetClick, onFreeBetSave, onFreeBetCancel, freeBetValue, onFreeBetValueChange }) => {
    const [passVisible, setPassVisible] = useState(false);
    const statusClasses: Record<CasaStatus, string> = { 'ativa': 'bg-green-500', 'limitada': 'bg-yellow-500', 'em_verificacao': 'bg-blue-500', 'inativa': 'bg-red-500' };
    const houseUrl = getHouseUrl(casa.nome);
    
    const houseNameContent = (
         <h3 className="text-md font-semibold text-white">{casa.nome}</h3>
    );

    return (
        <div className="card p-3 flex flex-col space-y-2">
            <div className="flex justify-between items-start">
                {houseUrl ? (
                    <a href={houseUrl} target="_blank" rel="noopener noreferrer" className="flex-1 pr-2 hover:underline hover:text-green-400 transition-colors">
                        {houseNameContent}
                    </a>
                ) : (
                    <div className="flex-1 pr-2">{houseNameContent}</div>
                )}
                <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${statusClasses[casa.status]}`}>{casa.status.replace('_', ' ')}</span>
            </div>
            <p className="text-xl font-bold text-green-400">R$ {casa.saldo.toFixed(2)}</p>
            
            <div className="space-y-1 pt-1 border-t border-gray-700/50">
                <InfoField label="Login" value={casa.login} />
                <InfoField label="Senha" value={casa.senha} isPassword={true} passVisible={passVisible} onToggleVisibility={() => setPassVisible(!passVisible)} />
            </div>

            <div className="flex flex-wrap gap-1 pt-1">
                <button onClick={onBalance} className="flex-1 btn-action-sm bg-green-600">Dep/Saque</button>
                <button onClick={onFreeBetClick} className="flex-1 btn-action-sm bg-purple-600">FreeBet</button>
                <button onClick={onEdit} className="flex-1 btn-action-sm bg-blue-600">Editar</button>
            </div>
            
            {isFreeBetOpen && (
                <div className="pt-2 border-t border-gray-700/50 space-y-2">
                    <label className="text-xs font-medium text-gray-300">Valor da Aposta Grátis (R$)</label>
                    <input type="number" value={freeBetValue} onChange={e => onFreeBetValueChange(e.target.value)} className="input-text !text-xs !p-1.5 !h-auto" placeholder="Ex: 50.00" autoFocus />
                    <div className="flex space-x-2">
                        <button onClick={onFreeBetSave} className="flex-1 btn-action-sm bg-green-600">Confirmar</button>
                        <button onClick={onFreeBetCancel} className="flex-1 btn-action-sm bg-gray-600">Cancelar</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const InfoField = ({ label, value, isPassword = false, passVisible = false, onToggleVisibility = () => {} }) => (
    <div>
        <label className="text-xs font-medium text-gray-400">{label}</label>
        <div className="flex items-center bg-gray-900-custom p-1 rounded-md">
            <span className="flex-1 text-xs text-gray-200 truncate">{isPassword && !passVisible ? '••••••••' : (value || 'N/A')}</span>
             {isPassword && value && (
                <button onClick={onToggleVisibility} className="text-gray-400 hover:text-white ml-1">
                    {passVisible ? <EyeSlashIcon className="h-3 w-3"/> : <EyeIcon className="h-3 w-3"/>}
                </button>
            )}
            {value && <button className="btn-copy !text-[10px] !p-0.5" onClick={() => navigator.clipboard.writeText(value)}>Copiar</button>}
        </div>
    </div>
);

const CasaModal = ({ isOpen, onClose, onSave, casaToEdit, existingCasas }) => {
    const [formData, setFormData] = useState<Casa>({ id: '', nome: '', saldo: 0, status: 'ativa', login: '', senha: '', createdAt: '', statusLastChanged: '' });

    useEffect(() => {
        if (isOpen) {
            if (casaToEdit) {
                setFormData({ ...casaToEdit });
            } else {
                const now = new Date().toISOString();
                setFormData({
                    id: `casa_${Date.now()}`,
                    nome: '',
                    saldo: 0,
                    status: 'ativa',
                    login: '',
                    senha: '',
                    createdAt: now,
                    statusLastChanged: now
                });
            }
        }
    }, [isOpen, casaToEdit]);

    const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSelectChange = e => setFormData({ ...formData, nome: e.target.value });

    const availableHouses = houseNameList.filter(name => !existingCasas.some(c => c.nome === name && c.id !== formData.id));

    const handleSubmit = useCallback(() => {
        if (!formData.nome) return alert("Selecione um nome para a casa.");
        
        const finalData = { ...formData };
        // If status changed, update the timestamp
        if (casaToEdit && casaToEdit.status !== finalData.status) {
            finalData.statusLastChanged = new Date().toISOString();
        }

        onSave(finalData);
    }, [formData, onSave, casaToEdit]);

    // Handle keyboard events and backdrop click
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, handleSubmit]);


    if (!isOpen) return null;
    
    return (
        <div onClick={onClose} className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
            <div onClick={e => e.stopPropagation()} className="modal-content p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-xl font-semibold text-white mb-4">{casaToEdit ? 'Editar' : 'Adicionar'} Casa</h3>
                <div className="space-y-4">
                    {!casaToEdit && (
                        <div><label className="block text-sm font-medium text-gray-400 mb-1">Nome da Casa</label><select value={formData.nome} onChange={handleSelectChange} className="input-select" autoFocus><option value="">Selecione da lista...</option>{availableHouses.map(h => <option key={h} value={h}>{h}</option>)}</select></div>
                    )}
                    <div><label className="block text-sm font-medium text-gray-400 mb-1">Status</label><select name="status" value={formData.status} onChange={handleChange} className="input-select"><option value="ativa">Ativa</option><option value="limitada">Limitada</option><option value="em_verificacao">Em Verificação</option><option value="inativa">Inativa</option></select></div>
                    <div><label className="block text-sm font-medium text-gray-400 mb-1">Login</label><input type="text" name="login" value={formData.login} onChange={handleChange} className="input-text" /></div>
                    <div><label className="block text-sm font-medium text-gray-400 mb-1">Senha</label><input type="text" name="senha" value={formData.senha} onChange={handleChange} className="input-text" /></div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Cancelar</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Salvar</button>
                </div>
            </div>
        </div>
    );
};