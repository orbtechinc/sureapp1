import React, { useMemo } from 'react';
import { Contingente } from '../types';
import { PlusIcon, EyeIcon, EyeSlashIcon } from './Icons';

// Helper to copy text to clipboard
const handleCopy = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        // Optional: show a small notification
        console.log(`${fieldName} copied!`);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
    });
};

// Helper to format date string from YYYY-MM-DD to DD/MM/YYYY
const formatDateBR = (isoDate?: string): string | undefined => {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
        return isoDate; // Return original if falsy or not in expected format
    }
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
};

const InfoField: React.FC<{ label: string; value?: string; isPassword?: boolean }> = ({ label, value, isPassword = false }) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const displayValue = value ? (isPassword && !isVisible ? '••••••••' : value) : '<i class="text-gray-500">N/A</i>';

    return (
        <div className="text-sm">
            <label className="font-medium text-gray-400">{label}:</label>
            <div className="flex items-center">
                <span className="text-gray-200" dangerouslySetInnerHTML={{ __html: displayValue }} />
                {isPassword && value && (
                    <button onClick={() => setIsVisible(!isVisible)} className="ml-2 text-gray-400 hover:text-white">
                        {isVisible ? <EyeSlashIcon className="h-4 w-4"/> : <EyeIcon className="h-4 w-4"/>}
                    </button>
                )}
                {value && <button className="btn-copy" onClick={() => handleCopy(value, label)}>Copiar</button>}
            </div>
        </div>
    );
};

const ContingenteCard: React.FC<{
    contingente: Contingente;
    isActive: boolean;
    onSelect: () => void;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    onBalance: (id: string) => void;
}> = ({ contingente, isActive, onSelect, onEdit, onDelete, onBalance }) => {
    const handleButtonClick = (e: React.MouseEvent, callback: () => void) => {
        e.stopPropagation();
        callback();
    };
    
    // EXPANDED HORIZONTAL CARD
    if (isActive) {
        return (
            <div className="card p-6 col-span-full animate-fade-in-down flex flex-col md:flex-row gap-6">
                {/* Left Column: Basic Info & Actions */}
                <div className="flex flex-col space-y-4 md:w-1/3 lg:w-1/4">
                    <div>
                        <h4 className="text-2xl font-bold text-white">{contingente.nome}</h4>
                        <p className="text-3xl font-bold text-blue-400">R$ {contingente.bancoSaldo?.toFixed(2) || '0.00'}</p>
                    </div>
                    <div className="flex-grow"></div> {/* Spacer */}
                    <div className="flex flex-col gap-2 pt-4 border-t border-gray-700-custom">
                        <button onClick={(e) => handleButtonClick(e, () => onBalance(contingente.id))} className="w-full btn-action-sm bg-green-600 !py-2 !text-base">Gerenciar Banco</button>
                        <button onClick={(e) => handleButtonClick(e, () => onEdit(contingente.id))} className="w-full btn-action-sm bg-blue-600 !py-2 !text-base">Editar Perfil</button>
                        <button onClick={(e) => handleButtonClick(e, () => onDelete(contingente.id))} className="w-full btn-action-sm bg-red-700 !py-2 !text-base">Excluir Perfil</button>
                    </div>
                </div>

                {/* Right Column: Details */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 md:border-l md:border-gray-700-custom md:pl-6">
                    <div className="space-y-3">
                        <h5 className="text-lg font-semibold text-white">Dados Bancários</h5>
                        <InfoField label="Login" value={contingente.loginBanco} />
                        <InfoField label="Senha" value={contingente.senhaBanco} isPassword />
                        <InfoField label="PIN" value={contingente.pinBanco} isPassword />
                    </div>
                    <div className="space-y-3">
                        <h5 className="text-lg font-semibold text-white">Dados Cadastrais</h5>
                        <InfoField label="CPF" value={contingente.cpf} />
                        <InfoField label="Nascimento" value={formatDateBR(contingente.dataNascimento)} />
                        <InfoField label="Telefone" value={contingente.telefone} />
                        <InfoField label="CEP" value={contingente.cep} />
                        <InfoField label="Email (Casas)" value={contingente.email} />
                        <InfoField label="Senha (Casas)" value={contingente.senhaEmail} isPassword />
                    </div>
                </div>
            </div>
        );
    }

    // COLLAPSED SQUARE CARD
    return (
        <div 
            className="card p-4 flex flex-col justify-between aspect-square transition-all duration-300 ease-in-out hover:border-green-500 cursor-pointer"
            onClick={onSelect}
        >
            <div className="text-center">
                <h4 className="text-lg font-bold text-white truncate" title={contingente.nome}>{contingente.nome}</h4>
                <p className="text-2xl font-bold text-blue-400">R$ {contingente.bancoSaldo?.toFixed(2) || '0.00'}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-700-custom">
                <button onClick={(e) => handleButtonClick(e, () => onBalance(contingente.id))} className="flex-1 btn-action-sm bg-green-600">Banco</button>
                <button onClick={(e) => handleButtonClick(e, () => onEdit(contingente.id))} className="flex-1 btn-action-sm bg-blue-600">Editar</button>
                <button onClick={(e) => handleButtonClick(e, () => onDelete(contingente.id))} className="flex-1 btn-action-sm bg-red-700">Excluir</button>
            </div>
        </div>
    );
};

interface ContingentesViewProps {
    contingentes: Contingente[];
    activeId: string | null;
    onSetActive: (id: string | null) => void;
    onAdd: () => void;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    onBalance: (id: string) => void;
}

export const ContingentesView: React.FC<ContingentesViewProps> = ({
    contingentes,
    activeId,
    onSetActive,
    onAdd,
    onEdit,
    onDelete,
    onBalance
}) => {

    const sortedContingentes = useMemo(() => {
        const sorted = [...contingentes].sort((a, b) => a.nome.localeCompare(b.nome));
        if (!activeId) return sorted;
        
        const activeContingente = sorted.find(c => c.id === activeId);
        if (!activeContingente) return sorted;

        return [
            activeContingente,
            ...sorted.filter(c => c.id !== activeId)
        ];
    }, [contingentes, activeId]);

    const handleCardSelect = (id: string) => {
        // If the clicked card is already active, collapse it. Otherwise, make it active.
        onSetActive(activeId === id ? null : id);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <h2 className="text-xl font-semibold text-white">Gerenciar Perfis (Contingentes)</h2>
                <button onClick={onAdd} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700">
                    <PlusIcon />
                    <span>Novo Perfil</span>
                </button>
            </div>
            
            {contingentes.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {sortedContingentes.map(c => (
                        <ContingenteCard 
                            key={c.id} 
                            contingente={c}
                            isActive={activeId === c.id}
                            onSelect={() => handleCardSelect(c.id)}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onBalance={onBalance}
                        />
                    ))}
                </div>
            ) : (
                 <div className="card p-6 text-center text-gray-400">
                    Nenhum perfil criado. Clique em "Novo Perfil" para começar.
                </div>
            )}
            
            {/* FIX: Replaced unsupported <style jsx> with a standard <style> tag to fix TypeScript compilation error. Styles are now global. */}
            <style>{`
                .btn-action-sm {
                    padding: 4px 8px;
                    border-radius: 0.25rem;
                    font-weight: 600;
                    font-size: 0.75rem;
                    color: white;
                    transition: background-color 0.2s;
                }
                .btn-action-sm:hover { filter: brightness(1.1); }
                .animate-fade-in-down {
                    animation: fadeInDown 0.4s ease-in-out;
                }
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};