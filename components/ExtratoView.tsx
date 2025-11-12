import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';

interface ExtratoViewProps {
    transactions: Transaction[];
}

export const ExtratoView: React.FC<ExtratoViewProps> = ({ transactions }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(t => {
                if (!startDate && !endDate) return true;

                const transactionDate = new Date(t.date);

                // Check against start date
                if (startDate) {
                    const filterStartDate = new Date(startDate);
                    // Adjust for timezone by setting time to the very beginning of the selected day
                    filterStartDate.setHours(0, 0, 0, 0);
                    if (transactionDate < filterStartDate) return false;
                }

                // Check against end date
                if (endDate) {
                    const filterEndDate = new Date(endDate);
                    // Adjust for timezone by setting time to the very end of the selected day to make it inclusive
                    filterEndDate.setHours(23, 59, 59, 999);
                    if (transactionDate > filterEndDate) return false;
                }

                return true;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, startDate, endDate]);
    
    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h2 className="text-xl font-semibold text-white">Extrato de Movimentações</h2>
                <div className="flex items-center gap-2 flex-wrap bg-gray-900-custom p-2 rounded-lg">
                    <label htmlFor="start-date" className="text-sm text-gray-400">De:</label>
                    <input
                        id="start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="input-text !w-auto"
                    />
                    <label htmlFor="end-date" className="text-sm text-gray-400">Até:</label>
                    <input
                        id="end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="input-text !w-auto"
                    />
                    <button onClick={handleClearFilters} className="px-3 py-1.5 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm">Limpar</button>
                </div>
            </div>
            <div className="card p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-900-custom">
                            <tr>
                                <th scope="col" className="px-6 py-3">Data</th>
                                <th scope="col" className="px-6 py-3">Tipo</th>
                                <th scope="col" className="px-6 py-3">Descrição</th>
                                <th scope="col" className="px-6 py-3">Destino/Origem</th>
                                <th scope="col" className="px-6 py-3 text-right">Valor (R$)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-8">Nenhuma transação encontrada para o período selecionado.</td>
                                </tr>
                            ) : (
                                filteredTransactions.map(t => (
                                    <tr key={t.id} className="border-b border-gray-700-custom hover:bg-gray-800/50">
                                        <td className="px-6 py-4 whitespace-nowrap">{new Date(t.date).toLocaleString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                t.type === 'deposito' ? 'bg-green-100 text-green-800' :
                                                t.type === 'saque' ? 'bg-red-100 text-red-800' :
                                                t.type === 'operacao' && t.amount > 0 ? 'bg-blue-100 text-blue-800' :
                                                t.type === 'operacao' && t.amount < 0 ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {t.type.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{t.description}</td>
                                        <td className="px-6 py-4">{t.contingenteNome}</td>
                                        <td className={`px-6 py-4 text-right font-bold ${t.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {t.amount.toFixed(2)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
