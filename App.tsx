import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { DashboardView } from './components/DashboardView';
import { RegistrarView } from './components/RegistrarView';
import { EntradasView } from './components/EntradasView';
import { ContingentesView } from './components/ContingentesView';
import { CasasApostasView } from './components/CasasApostasView';
import { ExtratoView } from './components/ExtratoView';
import { StatisticsView } from './components/StatisticsView';
import { ContingenteModal } from './components/ContingenteModal';
import { BalanceModal } from './components/BalanceModal';
import { Contingente, Casa, Entry, Aposta, EntryStatus, Transaction, UnsavedEntry, CasaStatus } from './types';

type View = 'dashboard' | 'registrar' | 'entradas' | 'perfis' | 'casas' | 'extrato' | 'estatisticas';
export type DateFilter = '7d' | '30d' | '1y' | 'all';

type AssignModalState = {
    isOpen: boolean;
    entry: UnsavedEntry | null;
    assignments: { [key: number]: string }; // { apostaIndex: contingenteId }
};

type BalanceModalState = {
    isOpen: boolean;
    contingente: Contingente | null;
    casa?: Casa | null;
    targetStatus?: CasaStatus; // For enforcing deposit rules
};

const App: React.FC = () => {
    // Main State
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [contingentes, setContingentes] = useState<Contingente[]>(() => JSON.parse(localStorage.getItem('contingentes_v2') || '[]'));
    const [activeContingenteId, setActiveContingenteId] = useState<string | null>(() => localStorage.getItem('activeContingenteId_v2') || null);
    const [entradas, setEntradas] = useState<Entry[]>(() => JSON.parse(localStorage.getItem('entradas_v2') || '[]'));
    const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem('transactions_v2') || '[]'));
    
    // Dashboard State
    const [initialBankroll, setInitialBankroll] = useState<number | null>(() => {
        const saved = localStorage.getItem('initialBankroll_v2');
        return saved ? parseFloat(saved) : null;
    });
    const [isInitialBankrollModalOpen, setIsInitialBankrollModalOpen] = useState(false);
    const [dateFilter, setDateFilter] = useState<DateFilter>('all');
    const [totalProfilesCreated, setTotalProfilesCreated] = useState<number>(() => {
        const saved = localStorage.getItem('totalProfilesCreated_v2');
        if (saved) {
            return parseInt(saved, 10);
        }
        // One-time migration for existing users
        const existingProfiles = JSON.parse(localStorage.getItem('contingentes_v2') || '[]');
        return existingProfiles.length;
    });


    // Modal States
    const [isContingenteModalOpen, setIsContingenteModalOpen] = useState(false);
    const [contingenteToEdit, setContingenteToEdit] = useState<Contingente | null>(null);
    const [isQuickContingenteMode, setIsQuickContingenteMode] = useState(false);
    
    const [assignModal, setAssignModal] = useState<AssignModalState>({ isOpen: false, entry: null, assignments: {} });
    const [balanceModal, setBalanceModal] = useState<BalanceModalState>({ isOpen: false, contingente: null, casa: null });

    // Check for initial bankroll on mount
    useEffect(() => {
        if (initialBankroll === null) {
            setIsInitialBankrollModalOpen(true);
        }
    }, [initialBankroll]);

    // Persist state to localStorage
    useEffect(() => { localStorage.setItem('contingentes_v2', JSON.stringify(contingentes)); }, [contingentes]);
    useEffect(() => { localStorage.setItem('activeContingenteId_v2', activeContingenteId || ''); }, [activeContingenteId]);
    useEffect(() => { localStorage.setItem('entradas_v2', JSON.stringify(entradas)); }, [entradas]);
    useEffect(() => { localStorage.setItem('transactions_v2', JSON.stringify(transactions)); }, [transactions]);
    useEffect(() => { 
        if (initialBankroll !== null) {
            localStorage.setItem('initialBankroll_v2', initialBankroll.toString());
        }
    }, [initialBankroll]);
    useEffect(() => {
        localStorage.setItem('totalProfilesCreated_v2', totalProfilesCreated.toString());
    }, [totalProfilesCreated]);

    const activeContingente = contingentes.find(c => c.id === activeContingenteId) || (contingentes.length > 0 ? contingentes[0] : null);
    
    useEffect(() => {
        if (!activeContingenteId && contingentes.length > 0) {
            setActiveContingenteId(contingentes[0].id);
        }
    }, [contingentes, activeContingenteId]);

    // --- DASHBOARD DATA CALCULATION ---
    const dashboardData = useMemo(() => {
        const now = new Date();
        const filterDate = new Date();

        switch (dateFilter) {
            case '7d': filterDate.setDate(now.getDate() - 7); break;
            case '30d': filterDate.setDate(now.getDate() - 30); break;
            case '1y': filterDate.setFullYear(now.getFullYear() - 1); break;
            case 'all':
            default: filterDate.setTime(0);
        }

        const completedEntries = entradas
            .filter(e => e.status !== 'Pendente' && new Date(e.createdAt) >= filterDate)
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        const totalProfit = completedEntries.reduce((sum, entry) => sum + (entry.lucroFinal || 0), 0);
        const roi = initialBankroll && initialBankroll > 0 ? (totalProfit / initialBankroll) * 100 : 0;

        const currentTotalBalance = contingentes.reduce((sum, c) => {
            const casasBalance = c.casas.reduce((s, casa) => s + casa.saldo, 0);
            return sum + c.bancoSaldo + casasBalance;
        }, 0);

        let cumulativeProfit = 0;
        const chartData = {
            labels: completedEntries.map(e => new Date(e.createdAt).toLocaleDateString('pt-BR')),
            data: completedEntries.map(e => {
                cumulativeProfit += (e.lucroFinal || 0);
                return cumulativeProfit;
            })
        };

        return {
            initialBankroll: initialBankroll || 0,
            currentTotalBalance,
            totalProfit,
            roi,
            totalCompletedEntries: completedEntries.length,
            totalProfilesCreated,
            chartData
        };
    }, [dateFilter, entradas, contingentes, initialBankroll, totalProfilesCreated]);

    // --- UTILS ---
    const logTransaction = (type: Transaction['type'], amount: number, description: string, contingenteId: string) => {
        const contingente = contingentes.find(c => c.id === contingenteId);
        if (!contingente) return;
        
        const newTransaction: Transaction = {
            id: uuidv4(),
            date: new Date().toISOString(),
            type,
            description,
            amount,
            contingenteId,
            contingenteNome: contingente.nome,
        };
        setTransactions(prev => [newTransaction, ...prev]);
    };

    const normalizeName = (name: string): string => {
        return name.toLowerCase().replace(/\(br\)/g, '').replace(/[^a-z0-9]/gi, '').trim();
    };
    
    // --- Handlers ---
    const handleSaveInitialBankroll = (amount: number) => {
        if (amount > 0) {
            setInitialBankroll(amount);
            setIsInitialBankrollModalOpen(false);
        } else {
            alert("Por favor, insira um valor positivo para a banca inicial.");
        }
    };
    
    const handleSetActiveContingente = (id: string | null) => {
        setActiveContingenteId(id);
    };
    
    const handleOpenContingenteModal = (contingente: Contingente | null, quickMode = false) => {
        setContingenteToEdit(contingente);
        setIsQuickContingenteMode(quickMode);
        setIsContingenteModalOpen(true);
    };

    const handleSaveContingente = (data: Omit<Contingente, 'id' | 'casas'>) => {
        let savedContingenteId = '';
        if (contingenteToEdit) {
            savedContingenteId = contingenteToEdit.id;
            setContingentes(prev => prev.map(c => c.id === contingenteToEdit.id ? { ...c, ...data } : c));
        } else {
            const newContingente: Contingente = { ...data, id: uuidv4(), casas: [] };
            savedContingenteId = newContingente.id;
            setContingentes(prev => [...prev, newContingente]);
            if (!activeContingenteId) setActiveContingenteId(newContingente.id);
            // Increment the historical counter for new profiles
            setTotalProfilesCreated(prev => prev + 1);
        }
        setIsContingenteModalOpen(false);

        if (isQuickContingenteMode && assignModal.entry) {
            const nextEmptyIndex = Object.keys(assignModal.assignments).length;
            setAssignModal(prev => ({
                ...prev,
                assignments: { ...prev.assignments, [nextEmptyIndex]: savedContingenteId }
            }));
        }
    };
    
    const handleDeleteContingente = useCallback((id: string) => {
        if (window.confirm('Tem certeza que deseja excluir este perfil e todos os seus dados associados (casas, entradas, transações)? Esta ação é irreversível.')) {
            // Filter out the deleted profile
            const updatedContingentes = contingentes.filter(c => c.id !== id);
            setContingentes(updatedContingentes);

            // Filter out entries and transactions associated with the deleted profile
            setEntradas(prev => prev.filter(e => !e.apostas.some(a => a.contingenteId === id)));
            setTransactions(prev => prev.filter(t => t.contingenteId !== id));
            
            // If the deleted profile was the active one, select a new active profile
            if (activeContingenteId === id) {
                const newActiveId = updatedContingentes.length > 0 ? updatedContingentes[0].id : null;
                setActiveContingenteId(newActiveId);
            }
        }
    }, [contingentes, activeContingenteId]);

    const handleScanSuccess = (entry: UnsavedEntry) => {
        const initialAssignments = {};
        entry.apostas.forEach((aposta, index) => {
             if (activeContingente) {
                initialAssignments[index] = activeContingente.id;
            }
        });
        setAssignModal({ isOpen: true, entry, assignments: initialAssignments });
    };
    
    const handleConfirmAssignment = () => {
        if (!assignModal.entry) return;

        const newApostas: (Aposta | null)[] = assignModal.entry.apostas.map((aposta, index) => {
            const contingenteId = assignModal.assignments[index];
            if (!contingenteId) return null;
            const contingente = contingentes.find(c => c.id === contingenteId);
            if (!contingente) return null;
            return { ...aposta, contingenteId, contingenteNome: contingente.nome };
        });

        if (newApostas.some(a => a === null)) return alert("Por favor, atribua um perfil a cada aposta.");

        let updatedContingentes = [...contingentes];
        let newlyCreatedHouses: { casaNome: string, contingenteNome: string }[] = [];

        for (const aposta of newApostas as Aposta[]) {
            const contingente = updatedContingentes.find(c => c.id === aposta.contingenteId);
            if (!contingente) continue;

            const normalizedApostaCasa = normalizeName(aposta.casa);
            const houseExists = contingente.casas.some(c => normalizeName(c.nome) === normalizedApostaCasa);

            if (!houseExists) {
                const now = new Date().toISOString();
                const newCasa: Casa = {
                    id: uuidv4(),
                    nome: aposta.casa,
                    saldo: 0,
                    status: 'ativa',
                    login: contingente.email || '',
                    senha: contingente.senhaEmail || '',
                    createdAt: now,
                    statusLastChanged: now,
                };
                updatedContingentes = updatedContingentes.map(c => 
                    c.id === contingente.id ? { ...c, casas: [...c.casas, newCasa] } : c
                );
                newlyCreatedHouses.push({ casaNome: newCasa.nome, contingenteNome: contingente.nome });
            }
        }
        
        setContingentes(updatedContingentes);

        if (newlyCreatedHouses.length > 0) {
            const message = newlyCreatedHouses.map(h => `A casa '${h.casaNome}' foi criada para o perfil '${h.contingenteNome}'.`).join('\n');
            alert(`${message}\nA entrada não pode ser feita por falta de saldo. Por favor, deposite fundos na(s) casa(s) recém-criada(s).`);
            setAssignModal({ isOpen: false, entry: null, assignments: {} });
            setCurrentView('casas');
            return;
        }

        for (const aposta of newApostas as Aposta[]) {
            const contingente = updatedContingentes.find(c => c.id === aposta.contingenteId);
            const casa = contingente?.casas.find(c => normalizeName(c.nome) === normalizeName(aposta.casa));
            if (!casa || casa.saldo < aposta.stake) {
                alert(`Saldo insuficiente na casa '${aposta.casa}' para o perfil '${contingente?.nome}'. Saldo: R$ ${casa?.saldo.toFixed(2)}, Aposta: R$ ${aposta.stake.toFixed(2)}.`);
                return;
            }
        }

        const finalContingentes = updatedContingentes.map(c => {
            const newCasas = c.casas.map(ca => {
                let totalDebit = 0;
                (newApostas as Aposta[]).forEach(ap => {
                    if (ap.contingenteId === c.id && normalizeName(ap.casa) === normalizeName(ca.nome)) {
                        totalDebit += ap.stake;
                    }
                });
                return { ...ca, saldo: ca.saldo - totalDebit };
            });
            return { ...c, casas: newCasas };
        });

        setContingentes(finalContingentes);

        (newApostas as Aposta[]).forEach(ap => {
            if (ap.stake > 0) {
                logTransaction('operacao', -ap.stake, `Investimento: ${assignModal.entry?.evento} (${ap.casa})`, ap.contingenteId!);
            }
        });

        const newEntry: Entry = {
            ...assignModal.entry,
            id: uuidv4(),
            status: 'Pendente',
            createdAt: new Date().toISOString(),
            apostas: newApostas as Aposta[],
        };

        setEntradas(prev => [newEntry, ...prev]);
        setAssignModal({ isOpen: false, entry: null, assignments: {} });
        alert('Entrada registrada com sucesso! Saldos das casas debitados.');
        setCurrentView('entradas');
    };

    const handleResolveEntry = (entryId: string, status: EntryStatus, winningAposta?: Aposta, cashoutReturns?: { [key: number]: number }) => {
        const entry = entradas.find(e => e.id === entryId);
        if (!entry) return;

        let lucroFinal = 0;
        // FIX: Explicitly type `vencedor` as a string to prevent incorrect type inference.
        let vencedor: string = status;
        let returnsByContingente: { [contingenteId: string]: { [casaId: string]: number } } = {};

        if (status === 'Ganha' && winningAposta) {
            lucroFinal = winningAposta.lucroNum ?? 0;
            vencedor = winningAposta.casa;
            const contingenteId = winningAposta.contingenteId!;
            const retornoBruto = entry.investimentoTotal + lucroFinal;
            
            if (!returnsByContingente[contingenteId]) returnsByContingente[contingenteId] = {};
            
            const contingente = contingentes.find(c => c.id === contingenteId);
            const casa = contingente?.casas.find(c => normalizeName(c.nome) === normalizeName(winningAposta.casa));
            if (casa) {
                returnsByContingente[contingenteId][casa.id] = retornoBruto;
                logTransaction('operacao', retornoBruto, `Retorno: ${entry.evento} (${winningAposta.casa})`, contingenteId);
            }
        } else if (status === 'Devolvida') {
            lucroFinal = 0;
            vencedor = 'Devolvida/DNB';
            entry.apostas.forEach(aposta => {
                const contingenteId = aposta.contingenteId!;
                 if (!returnsByContingente[contingenteId]) returnsByContingente[contingenteId] = {};
                const contingente = contingentes.find(c => c.id === contingenteId);
                const casa = contingente?.casas.find(c => normalizeName(c.nome) === normalizeName(aposta.casa));
                 if (casa) {
                    returnsByContingente[contingenteId][casa.id] = (returnsByContingente[contingenteId][casa.id] || 0) + aposta.stake;
                    logTransaction('operacao', aposta.stake, `Reembolso: ${entry.evento} (${aposta.casa})`, contingenteId);
                }
            });
        } else if (status === 'Cashout' && cashoutReturns) {
            const totalReturns = Object.values(cashoutReturns).reduce((sum, val) => sum + val, 0);
            lucroFinal = totalReturns - entry.investimentoTotal;
            vencedor = 'Cashout Manual';
            entry.apostas.forEach((aposta, index) => {
                const cashoutValue = cashoutReturns[index] || 0;
                if (cashoutValue > 0) {
                    const contingenteId = aposta.contingenteId!;
                    if (!returnsByContingente[contingenteId]) returnsByContingente[contingenteId] = {};
                    const contingente = contingentes.find(c => c.id === contingenteId);
                    const casa = contingente?.casas.find(c => normalizeName(c.nome) === normalizeName(aposta.casa));
                    if (casa) {
                       returnsByContingente[contingenteId][casa.id] = (returnsByContingente[contingenteId][casa.id] || 0) + cashoutValue;
                       logTransaction('operacao', cashoutValue, `Cashout: ${entry.evento} (${aposta.casa})`, contingenteId);
                    }
                }
            });
        }

        setContingentes(prev => prev.map(c => {
            if (returnsByContingente[c.id]) {
                const newCasas = c.casas.map(ca => {
                    if (returnsByContingente[c.id][ca.id]) {
                        return { ...ca, saldo: ca.saldo + returnsByContingente[c.id][ca.id] };
                    }
                    return ca;
                });
                return { ...c, casas: newCasas };
            }
            return c;
        }));
        
        setEntradas(prev => prev.map(e => e.id === entryId ? {...e, status, lucroFinal, vencedor} : e));
    };

    const handleCasaUpdate = (contingenteId: string, updatedCasas: Casa[]) => {
        setContingentes(prev => prev.map(c => c.id === contingenteId ? { ...c, casas: updatedCasas } : c));
    };

    const handleBalanceUpdate = (type: 'deposito' | 'saque', amount: number) => {
        if (!balanceModal.contingente) return;
        const cId = balanceModal.contingente.id;
        
        if (balanceModal.casa) { // House balance
            const casaId = balanceModal.casa.id;
            const currentBankBalance = balanceModal.contingente.bancoSaldo;
            if (type === 'deposito' && amount > currentBankBalance) {
                return alert(`Saldo em banco insuficiente. Disponível: R$ ${currentBankBalance.toFixed(2)}`);
            }

            setContingentes(prev => prev.map(c => {
                if (c.id === cId) {
                    const newBalanceBank = type === 'deposito' ? c.bancoSaldo - amount : c.bancoSaldo + amount;
                    const newCasas = c.casas.map(ca => {
                        if (ca.id === casaId) {
                            const newBalanceCasa = type === 'deposito' ? ca.saldo + amount : ca.saldo - amount;
                            return { ...ca, saldo: newBalanceCasa };
                        }
                        return ca;
                    });
                    return { ...c, bancoSaldo: newBalanceBank, casas: newCasas };
                }
                return c;
            }));
            const logAmount = type === 'deposito' ? amount : -amount;
            logTransaction(type, logAmount, `Transferência para ${balanceModal.casa.nome}`, cId);

        } else { // Bank balance
             setContingentes(prev => prev.map(c => {
                if (c.id === cId) {
                    const newBalance = type === 'deposito' ? c.bancoSaldo + amount : c.bancoSaldo - amount;
                    return { ...c, bancoSaldo: newBalance };
                }
                return c;
            }));
             const logAmount = type === 'deposito' ? amount : -amount;
            logTransaction(type, logAmount, `Movimentação no Banco`, cId);
        }
        setBalanceModal({ isOpen: false, contingente: null, casa: null });
    };

    const handleFreeBetSave = (contingenteId: string, casa: Casa, amount: number) => {
        setContingentes(prev => prev.map(c => {
            if (c.id === contingenteId) {
                const newCasas = c.casas.map(ca => ca.id === casa.id ? { ...ca, saldo: ca.saldo + amount } : ca);
                return { ...c, casas: newCasas };
            }
            return c;
        }));
        logTransaction('deposito', amount, `Aposta Grátis (${casa.nome})`, contingenteId);
    };

    const renderView = () => {
        switch (currentView) {
            case 'dashboard': return <DashboardView data={dashboardData} dateFilter={dateFilter} onDateFilterChange={setDateFilter} />;
            case 'registrar': return <RegistrarView onSaveEntry={handleScanSuccess} />;
            case 'entradas': return <EntradasView entradas={entradas} onResolve={handleResolveEntry} />;
            case 'perfis': return <ContingentesView contingentes={contingentes} activeId={activeContingenteId} onSetActive={handleSetActiveContingente} onAdd={() => handleOpenContingenteModal(null)} onEdit={(id) => handleOpenContingenteModal(contingentes.find(c=>c.id===id)!)} onDelete={handleDeleteContingente} onBalance={(id) => setBalanceModal({ isOpen: true, contingente: contingentes.find(c=>c.id===id)!})} />;
            case 'casas': return <CasasApostasView activeContingente={activeContingente} contingentes={contingentes} onCasaUpdate={handleCasaUpdate} onBalanceCasa={(contingente, casa) => setBalanceModal({ isOpen: true, contingente: contingente, casa: casa, targetStatus: casa.status })} onFreeBet={handleFreeBetSave} />;
            case 'extrato': return <ExtratoView transactions={transactions.filter(t => t.contingenteId === activeContingenteId)} />;
            case 'estatisticas': return <StatisticsView entradas={entradas} contingentes={contingentes} />;
            default: return <DashboardView data={dashboardData} dateFilter={dateFilter} onDateFilterChange={setDateFilter} />;
        }
    };
    
    return (
        <div className="min-h-screen bg-gray-900 text-gray-100">
            <header className="px-4 md:px-8 pt-4 md:pt-8">
                <h1 className="text-3xl font-bold text-center text-green-400">SureApp</h1>
            </header>
            
            <nav className="px-4 md:px-8 mt-8 mb-4">
                <div className="horizontal-scroll flex space-x-1 border-b border-gray-700 flex-nowrap overflow-x-auto">
                    <button onClick={() => setCurrentView('dashboard')} className={`tab-button ${currentView === 'dashboard' ? 'active' : ''}`}>Dashboard</button>
                    <button onClick={() => setCurrentView('registrar')} className={`tab-button ${currentView === 'registrar' ? 'active' : ''}`}>Registrar Entrada</button>
                    <button onClick={() => setCurrentView('entradas')} className={`tab-button ${currentView === 'entradas' ? 'active' : ''}`}>Minhas Entradas</button>
                    <button onClick={() => setCurrentView('perfis')} className={`tab-button ${currentView === 'perfis' ? 'active' : ''}`}>Perfis</button>
                    <button onClick={() => setCurrentView('casas')} className={`tab-button ${currentView === 'casas' ? 'active' : ''}`}>Casas de Apostas</button>
                     <button onClick={() => setCurrentView('extrato')} className={`tab-button ${currentView === 'extrato' ? 'active' : ''}`}>Extrato</button>
                     <button onClick={() => setCurrentView('estatisticas')} className={`tab-button ${currentView === 'estatisticas' ? 'active' : ''}`}>Estatísticas</button>
                </div>
            </nav>

            <main className="px-4 md:px-8 pb-8">
                <div className="card p-4 md:p-6">
                    {renderView()}
                </div>
            </main>

            {/* Modals */}
            <InitialBankrollModal 
                isOpen={isInitialBankrollModalOpen}
                onSave={handleSaveInitialBankroll}
            />

            <ContingenteModal 
                isOpen={isContingenteModalOpen}
                onClose={() => setIsContingenteModalOpen(false)}
                onSave={handleSaveContingente}
                contingenteToEdit={contingenteToEdit}
                quickMode={isQuickContingenteMode}
            />

            {assignModal.isOpen && assignModal.entry && (
                <AssignEntryModal
                    entry={assignModal.entry}
                    contingentes={contingentes}
                    assignments={assignModal.assignments}
                    onAssignmentChange={(index, contingenteId) => setAssignModal(p => ({...p, assignments: {...p.assignments, [index]: contingenteId}}))}
                    onClose={() => setAssignModal({isOpen: false, entry: null, assignments: {}})}
                    onConfirm={handleConfirmAssignment}
                    onQuickAdd={() => handleOpenContingenteModal(null, true)}
                />
            )}
            
            <BalanceModal
                isOpen={balanceModal.isOpen}
                onClose={() => setBalanceModal({ isOpen: false, contingente: null, casa: null })}
                onSave={handleBalanceUpdate}
                contingente={balanceModal.contingente}
                casa={balanceModal.casa}
                targetStatus={balanceModal.targetStatus}
            />

        </div>
    );
};

const AssignEntryModal = ({ entry, contingentes, assignments, onAssignmentChange, onClose, onConfirm, onQuickAdd }) => {
     // Handle keyboard events and backdrop click
    useEffect(() => {
        if (!entry) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                onConfirm();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [entry, onConfirm, onClose]);


     return (
        <div onClick={onClose} className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
            <div onClick={e => e.stopPropagation()} className="modal-content p-6 rounded-lg shadow-xl w-full max-w-2xl">
                <h3 className="text-xl font-semibold text-white mb-4">Atribuir Perfis à Entrada</h3>
                <p className="text-sm text-gray-400 mb-2">{entry.evento}</p>
                <p className="text-sm text-gray-400 mb-4">Total Investido: <span className="font-bold text-white">R$ {entry.investimentoTotal.toFixed(2)}</span></p>

                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                    {entry.apostas.map((aposta, index) => (
                        <div key={index} className="p-3 bg-gray-900-custom rounded-md">
                            <p className="font-semibold text-white">{aposta.casa} (@{aposta.odd})</p>
                            <p className="text-sm text-gray-300">{aposta.mercado} - Aposta: R$ {aposta.stake.toFixed(2)}</p>
                            <div className="mt-2">
                                <label className="block text-xs font-medium text-gray-400 mb-1">Atribuir ao Perfil:</label>
                                <select 
                                    value={assignments[index] || ''} 
                                    onChange={e => onAssignmentChange(index, e.target.value)}
                                    className="input-select"
                                >
                                    <option value="" disabled>Selecione um perfil...</option>
                                    {contingentes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                                    <option value="quick-add" className="text-green-400 font-bold">++ Criar Novo Perfil...</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-6 flex justify-between">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Cancelar</button>
                    <button onClick={onConfirm} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Confirmar e Registrar Entrada</button>
                </div>
            </div>
        </div>
    );
}

const InitialBankrollModal = ({ isOpen, onSave }) => {
    const [amount, setAmount] = useState('');

    const handleSave = useCallback(() => {
        const numericAmount = parseFloat(amount);
        if (!isNaN(numericAmount)) {
            onSave(numericAmount);
        } else {
            alert("Por favor, insira um valor numérico.");
        }
    }, [amount, onSave]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSave();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleSave]);
    
    // The Rules of Hooks require that Hooks are called in the same order each time a component renders.
    // An early return before all hooks are called violates this rule.
    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[100] modal-backdrop flex items-center justify-center p-4">
            <div onClick={e => e.stopPropagation()} className="modal-content p-8 rounded-lg shadow-xl w-full max-w-md text-center">
                <h3 className="text-2xl font-semibold text-white mb-2">Bem-vindo!</h3>
                <p className="text-gray-300 mb-6">Para começar, por favor, insira o valor da sua banca inicial total.</p>
                <div className="relative mb-6">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">R$</span>
                    <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="input-text text-center text-lg !h-12"
                        placeholder="1000.00"
                        autoFocus
                    />
                </div>
                <button
                    onClick={handleSave}
                    className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-md hover:bg-green-700 transition duration-300 ease-in-out"
                >
                    Salvar e Começar
                </button>
            </div>
        </div>
    );
};

export default App;