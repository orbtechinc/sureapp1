import React, { useState, useEffect, useCallback } from 'react';
import { Entry, Aposta, EntryStatus } from '../types';

interface EntradasViewProps {
    entradas: Entry[];
    onResolve: (entryId: string, status: EntryStatus, winningAposta?: Aposta, cashoutReturns?: { [key: number]: number }) => void;
}

export const EntradasView: React.FC<EntradasViewProps> = ({ entradas, onResolve }) => {
    const [cashoutModal, setCashoutModal] = useState<{ isOpen: boolean, entry: Entry | null }>({ isOpen: false, entry: null });

    const handleCashoutSave = (returns: { [key: number]: number }) => {
        if (cashoutModal.entry) {
            onResolve(cashoutModal.entry.id, 'Cashout', undefined, returns);
        }
        setCashoutModal({ isOpen: false, entry: null });
    };

    const pendingEntradas = entradas.filter(e => e.status === 'Pendente');
    const completedEntradas = entradas.filter(e => e.status !== 'Pendente');

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-semibold text-white mb-4">Entradas Pendentes</h2>
                {pendingEntradas.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">Nenhuma entrada pendente.</p>
                ) : (
                    <div className="space-y-4">
                    {pendingEntradas.map(entry => (
                        entry.source === 'BPO' 
                            ? <BpoEntryCard key={entry.id} entry={entry} onResolve={onResolve} onCashout={() => setCashoutModal({ isOpen: true, entry })} />
                            : <ArbEntryCard key={entry.id} entry={entry} onResolve={onResolve} onCashout={() => setCashoutModal({ isOpen: true, entry })} />
                    ))}
                    </div>
                )}
            </div>
             <div>
                <h2 className="text-xl font-semibold text-white mb-4">Histórico de Entradas</h2>
                {completedEntradas.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">Nenhuma entrada concluída.</p>
                ) : (
                    <div className="space-y-4">
                    {completedEntradas.map(entry => (
                        entry.source === 'BPO' 
                            ? <BpoEntryCard key={entry.id} entry={entry} onResolve={onResolve} onCashout={() => {}} />
                            : <ArbEntryCard key={entry.id} entry={entry} onResolve={onResolve} onCashout={() => {}} />
                    ))}
                    </div>
                )}
            </div>
            {cashoutModal.isOpen && <CashoutModal entry={cashoutModal.entry} onClose={() => setCashoutModal({ isOpen: false, entry: null })} onSave={handleCashoutSave} />}
        </div>
    );
};

// --- Sub-Components ---
// FIX: Add explicit prop types for card components to prevent issues with the special 'key' prop.
interface CardProps {
    entry: Entry;
    onResolve: (entryId: string, status: EntryStatus, winningAposta?: Aposta, cashoutReturns?: { [key: number]: number }) => void;
    onCashout: () => void;
}

const ArbEntryCard: React.FC<CardProps> = ({ entry, onResolve, onCashout }) => {
    const isPending = entry.status === 'Pendente';
    return (
        <div className={`card p-4 space-y-3 ${!isPending ? 'opacity-60' : ''}`}>
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${entry.source === 'Surebet' ? 'bg-green-600' : 'bg-blue-600'}`}>{entry.source.toUpperCase()}</span>
                    <span className="text-sm text-gray-400">{new Date(entry.createdAt).toLocaleString()}</span>
                </div>
                <span className={`text-sm font-semibold ${entry.roiGeral.includes('-') ? 'text-red-400' : 'text-green-400'}`}>{entry.roiGeral}</span>
            </div>
            <h4 className="text-lg font-semibold text-white">{entry.evento}</h4>
            <div className="border-t border-gray-700-custom pt-3 space-y-2">
                {entry.apostas.map((aposta, i) => (
                    <p key={i} className="text-gray-300">
                        <span className="font-semibold text-white">{aposta.casa}</span> ({aposta.contingenteNome}): {aposta.mercado} (@{aposta.odd}) - Invest: R$ {aposta.stake.toFixed(2)}
                    </p>
                ))}
            </div>
            {isPending ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    <button onClick={() => onResolve(entry.id, 'Ganha', entry.apostas[0])} className="btn-resolve bg-green-600">Vence: {entry.apostas[0].casa}</button>
                    <button onClick={() => onResolve(entry.id, 'Ganha', entry.apostas[1])} className="btn-resolve bg-blue-600">Vence: {entry.apostas[1].casa}</button>
                    <button onClick={() => onResolve(entry.id, 'Devolvida')} className="btn-resolve bg-gray-500">DNB</button>
                    <button onClick={onCashout} className="btn-resolve bg-yellow-600">Cashout</button>
                </div>
            ) : <CompletedInfo entry={entry} />}
        </div>
    );
};

const BpoEntryCard: React.FC<CardProps> = ({ entry, onResolve, onCashout }) => {
    const isPending = entry.status === 'Pendente';
    return (
        <div className={`card p-4 space-y-3 ${!isPending ? 'opacity-60' : ''}`}>
            <div className="flex justify-between items-center">
                 <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white bg-purple-600 px-2 py-0.5 rounded-full">B&P</span>
                    <span className="text-sm text-gray-400">{new Date(entry.createdAt).toLocaleString()}</span>
                </div>
                <span className={`text-sm font-semibold ${entry.roiGeral.includes('-') ? 'text-red-400' : 'text-green-400'}`}>{entry.roiGeral}</span>
            </div>
            <h4 className="text-lg font-semibold text-white">{entry.evento}</h4>
            <div className="border-t border-gray-700-custom pt-3 space-y-2">
                <ul className="space-y-2">
                    {entry.apostas.map((aposta, i) => (
                        <li key={i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-2 bg-gray-900-custom rounded-md">
                            <div className="flex-1 mb-2 sm:mb-0">
                                <span className="font-semibold text-white">{aposta.casa}</span> <span className="text-sm text-gray-400">({aposta.contingenteNome})</span>
                                <p className="text-sm text-gray-300">{aposta.mercado} (@{aposta.odd})</p>
                                <p className="text-sm text-gray-400">Invest: R$ {aposta.stake.toFixed(2)} | Lucro Pot: <span className={aposta.lucroNum && aposta.lucroNum < 0 ? 'text-red-400' : 'text-green-400'}>{aposta.lucro}</span></p>
                            </div>
                            {isPending && <button onClick={() => onResolve(entry.id, 'Ganha', aposta)} className="w-full sm:w-auto bg-green-600 text-white px-3 py-1 rounded-md font-semibold text-sm hover:bg-green-700">Vencedor</button>}
                        </li>
                    ))}
                </ul>
            </div>
            {isPending && (
                 <div className="flex space-x-2 pt-2">
                    <button onClick={() => onResolve(entry.id, 'Devolvida')} className="btn-resolve flex-1 bg-gray-500">DNB (Reembolso)</button>
                    <button onClick={onCashout} className="btn-resolve flex-1 bg-yellow-600">Cashout Manual</button>
                 </div>
            )}
            {!isPending && <CompletedInfo entry={entry} />}
        </div>
    );
};

const CompletedInfo: React.FC<{ entry: Entry }> = ({ entry }) => {
    const lucroCor = (entry.lucroFinal ?? 0) < 0 ? 'text-red-400' : 'text-green-400';
    return (
        <div className="border-t border-gray-700-custom pt-3 mt-3 text-sm">
            <p className="font-semibold text-white">Resultado (Concluído):</p>
            <p className="text-gray-300">Vencedor/Status: <span className="font-bold">{entry.vencedor || 'N/A'}</span></p>
            <p className="text-gray-300">Lucro Final: <span className={`font-bold ${lucroCor}`}>R$ {(entry.lucroFinal ?? 0).toFixed(2)}</span></p>
        </div>
    );
};

interface CashoutModalProps {
    entry: Entry | null;
    onClose: () => void;
    onSave: (returns: { [key: number]: number }) => void;
}

const CashoutModal: React.FC<CashoutModalProps> = ({ entry, onClose, onSave }) => {
    const [returns, setReturns] = useState<{ [key: number]: number }>({});

    const handleReturnChange = (index: number, value: string) => {
        setReturns(prev => ({...prev, [index]: parseFloat(value) || 0 }));
    };

    const handleSaveClick = useCallback(() => {
        onSave(returns);
    }, [returns, onSave]);

    // Handle keyboard events and backdrop click
    useEffect(() => {
        if (!entry) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveClick();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [entry, onClose, handleSaveClick]);

    if (!entry) return null;

    return (
        <div onClick={onClose} className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
            <div onClick={e => e.stopPropagation()} className="modal-content p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-lg font-semibold text-white mb-2">Resolver com Cashout</h3>
                <p className="text-sm text-gray-400 mb-4">{entry.evento}</p>
                <div className="space-y-3">
                    {entry.apostas.map((aposta, i) => (
                        <div key={i}>
                            <label className="block text-sm font-medium text-gray-400">Retorno {aposta.casa} ({aposta.contingenteNome})</label>
                            <input type="number" onChange={e => handleReturnChange(i, e.target.value)} className="input-text mt-1" placeholder="0.00" autoFocus={i === 0} />
                        </div>
                    ))}
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Cancelar</button>
                    <button onClick={handleSaveClick} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Salvar Resolução</button>
                </div>
            </div>
        </div>
    );
};