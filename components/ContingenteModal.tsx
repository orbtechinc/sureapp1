import React, { useState, useEffect, useCallback } from 'react';
import { Contingente } from '../types';

interface ContingenteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (contingente: Omit<Contingente, 'id' | 'casas'>) => void;
    contingenteToEdit?: Contingente | null;
    quickMode?: boolean;
}

export const ContingenteModal: React.FC<ContingenteModalProps> = ({ isOpen, onClose, onSave, contingenteToEdit, quickMode = false }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Omit<Contingente, 'id' | 'casas'>>({
        nome: '',
        bancoSaldo: 0,
        loginBanco: '',
        senhaBanco: '',
        pinBanco: '',
        cpf: '',
        dataNascimento: '',
        email: '',
        senhaEmail: '',
        telefone: '',
        cep: '',
    });

    useEffect(() => {
        if (isOpen) {
            setStep(1);
            if (contingenteToEdit) {
                setFormData({
                    nome: contingenteToEdit.nome || '',
                    bancoSaldo: contingenteToEdit.bancoSaldo || 0,
                    loginBanco: contingenteToEdit.loginBanco || '',
                    senhaBanco: contingenteToEdit.senhaBanco || '',
                    pinBanco: contingenteToEdit.pinBanco || '',
                    cpf: contingenteToEdit.cpf || '',
                    dataNascimento: contingenteToEdit.dataNascimento || '',
                    email: contingenteToEdit.email || '',
                    senhaEmail: contingenteToEdit.senhaEmail || '',
                    telefone: contingenteToEdit.telefone || '',
                    cep: contingenteToEdit.cep || '',
                });
            } else {
                 setFormData({
                    nome: '', bancoSaldo: 0, loginBanco: '', senhaBanco: '', pinBanco: '',
                    cpf: '', dataNascimento: '', email: '', senhaEmail: '', telefone: '', cep: '',
                });
            }
        }
    }, [isOpen, contingenteToEdit]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: name === 'bancoSaldo' ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = useCallback(() => {
        if (!formData.nome) return alert("O Nome do Perfil é obrigatório.");
        onSave(formData);
    }, [formData, onSave]);

    const handleNext = () => {
        if (!quickMode && step === 1) {
            setStep(2);
        }
    };

    // Handle keyboard events and backdrop click
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (quickMode || step === 2) {
                    handleSubmit();
                } else if (step === 1) {
                    handleNext();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, step, quickMode, handleSubmit]);


    if (!isOpen) return null;

    const renderQuickMode = () => (
        <>
            <h3 className="text-xl font-semibold text-white mb-4">Criar Novo Perfil Rápido</h3>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nome do Perfil</label>
                <input type="text" name="nome" value={formData.nome} onChange={handleChange} className="input-text" placeholder="Ex: Perfil Primário" required autoFocus/>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Saldo Inicial do Banco (Opcional)</label>
                <input type="number" name="bancoSaldo" value={formData.bancoSaldo} onChange={handleChange} className="input-text" />
            </div>
        </>
    );

    const renderFullModeStep1 = () => (
        <>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nome do Perfil (Obrigatório)</label>
                <input type="text" name="nome" value={formData.nome} onChange={handleChange} className="input-text" placeholder="Ex: Perfil Primário" required autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Login (Banco)</label>
                    <input type="text" name="loginBanco" value={formData.loginBanco} onChange={handleChange} className="input-text" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Senha (Banco)</label>
                    <input type="text" name="senhaBanco" value={formData.senhaBanco} onChange={handleChange} className="input-text" />
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">PIN do Banco</label>
                <input type="text" name="pinBanco" value={formData.pinBanco} onChange={handleChange} className="input-text" placeholder="Ex: 1234" />
            </div>
        </>
    );
    
    const renderFullModeStep2 = () => (
        <>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">CPF</label>
                    <input type="text" name="cpf" value={formData.cpf} onChange={handleChange} className="input-text" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Data de Nascimento</label>
                    <input type="date" name="dataNascimento" value={formData.dataNascimento} onChange={handleChange} className="input-text" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Telefone</label>
                    <input type="tel" name="telefone" value={formData.telefone} onChange={handleChange} className="input-text" placeholder="(XX) XXXXX-XXXX" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">CEP</label>
                    <input type="text" name="cep" value={formData.cep} onChange={handleChange} className="input-text" placeholder="XXXXX-XXX" />
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email (Login das Casas)</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-text" />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Senha (Padrão das Casas)</label>
                <input type="text" name="senhaEmail" value={formData.senhaEmail} onChange={handleChange} className="input-text" />
            </div>
        </>
    );

    return (
        <div onClick={onClose} className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
             <div onClick={e => e.stopPropagation()} className="modal-content p-6 rounded-lg shadow-xl w-full max-w-lg">
                {!quickMode && (
                    <>
                        <h3 className="text-xl font-semibold text-white mb-4">
                             {contingenteToEdit ? `Editar Perfil: ${contingenteToEdit.nome}` : 'Novo Perfil'}
                        </h3>
                         <div className="mb-4 flex space-x-1">
                            <button onClick={() => setStep(1)} className={`modal-tab-button ${step === 1 ? 'active' : ''}`}>1. Acesso</button>
                            <button onClick={() => setStep(2)} className={`modal-tab-button ${step === 2 ? 'active' : ''}`}>2. Dados Pessoais</button>
                        </div>
                    </>
                )}
                
                <div className="space-y-4">
                    {quickMode ? renderQuickMode() : (step === 1 ? renderFullModeStep1() : renderFullModeStep2())}
                </div>

                <div className="mt-6 flex justify-between">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Cancelar</button>
                    <div>
                        {!quickMode && step === 2 && (
                             <button onClick={() => setStep(1)} className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 mr-2">Voltar</button>
                        )}
                        {!quickMode && step === 1 && (
                            <button onClick={handleNext} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Avançar</button>
                        )}
                        {(quickMode || step === 2) && (
                            <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Salvar Perfil</button>
                        )}
                    </div>
                </div>
             </div>
        </div>
    );
};