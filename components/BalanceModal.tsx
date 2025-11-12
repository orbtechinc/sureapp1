import React, { useState, useEffect, useCallback } from 'react';
import { Contingente, Casa, CasaStatus } from '../types';

interface BalanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (type: 'deposito' | 'saque', amount: number) => void;
    contingente?: Contingente | null;
    casa?: Casa | null;
    targetStatus?: CasaStatus;
}

export const BalanceModal: React.FC<BalanceModalProps> = ({ isOpen, onClose, onSave, contingente, casa, targetStatus }) => {
    const [type, setType] = useState<'deposito' | 'saque'>('deposito');
    const [amount, setAmount] = useState('');

    useEffect(() => {
        if (isOpen) {
            setType('deposito');
            setAmount('');
        }
    }, [isOpen]);

    const handleSave = useCallback(() => {
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) return alert('Por favor, insira um valor válido.');
        onSave(type, numericAmount);
    }, [amount, type, onSave]);

    // Handle keyboard events and backdrop click
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSave();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, handleSave]);


    if (!isOpen || !contingente) return null;

    const targetName = casa ? `Casa: ${casa.nome}` : `Banco: ${contingente.nome}`;
    const currentBalance = casa ? casa.saldo : contingente.bancoSaldo;
    const isDepositDisabled = casa && targetStatus !== 'ativa' && type === 'deposito';

    return (
        <div onClick={onClose} className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
            <div onClick={e => e.stopPropagation()} className="modal-content p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-xl font-semibold text-white mb-2">Gerenciar Saldo</h3>
                <p className="text-sm text-gray-400 mb-4">{targetName} ({contingente.nome})</p>
                <p className="text-md text-white mb-4">Saldo Atual: <span className="font-bold">R$ {currentBalance?.toFixed(2) ?? '0.00'}</span></p>
                {!casa && <p className="text-xs text-gray-400 -mt-3 mb-4">Este é o seu saldo central para transferir para as casas.</p>}
                {casa && <p className="text-xs text-gray-400 -mt-3 mb-4">Depósitos debitam do seu Banco. Saques creditam no seu Banco. <br/> Saldo do Banco: R$ {contingente.bancoSaldo.toFixed(2)}</p>}
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Tipo de Operação</label>
                        <div className="flex space-x-2">
                             <button onClick={() => setType('deposito')} disabled={casa && targetStatus !== 'ativa'} className={`flex-1 p-2 rounded-md font-semibold text-sm ${type === 'deposito' ? 'bg-green-600 text-white' : 'bg-gray-600 hover:bg-gray-500'} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500 relative group`}>
                                Depósito
                                {isDepositDisabled && <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max bg-gray-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">Apenas casas ativas podem receber depósitos.</span>}
                            </button>
                            <button onClick={() => setType('saque')} className={`flex-1 p-2 rounded-md font-semibold text-sm ${type === 'saque' ? 'bg-yellow-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>Saque</button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Valor (R$)</label>
                        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="input-text" placeholder="0.00" autoFocus />
                    </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Cancelar</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Confirmar</button>
                </div>
            </div>
        </div>
    );
};