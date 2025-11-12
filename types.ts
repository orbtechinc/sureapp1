export type CasaStatus = 'ativa' | 'limitada' | 'em_verificacao' | 'inativa';

export interface Casa {
    id: string;
    nome: string;
    saldo: number;
    status: CasaStatus;
    login?: string;
    senha?: string;
    createdAt?: string; // ISO string for creation date
    statusLastChanged?: string; // ISO string for last status change
}

export interface Contingente {
    id: string;
    nome: string;
    bancoSaldo: number;
    loginBanco?: string;
    senhaBanco?: string;
    pinBanco?: string;
    cpf?: string;
    dataNascimento?: string;
    email?: string;
    senhaEmail?: string;
    telefone?: string;
    cep?: string;
    casas: Casa[];
}

export type EntryStatus = 'Pendente' | 'Ganha' | 'Devolvida' | 'Cashout';

export interface Aposta {
    casa: string;
    contingenteId?: string;
    contingenteNome?: string;
    mercado: string;
    odd: number;
    stake: number;
    isBoosted?: boolean;
    lucro?: string; // Formatted string
    lucroNum?: number; // Raw number for calculations
}

export interface Entry {
    id: string;
    source: 'BPO' | 'Surebet' | 'GreenSure' | 'Manual';
    evento: string;
    sport?: string;
    investimentoTotal: number;
    roiGeral: string; // Formatted string with %
    tipoBPO?: 'Missões' | 'SuperOdd' | 'Cashback';
    apostas: Aposta[];
    status: EntryStatus;
    createdAt: string; // ISO string
    vencedor?: string; // Nome da casa/aposta vencedora ou status
    lucroFinal?: number;
}

export type UnsavedEntry = Omit<Entry, 'id' | 'status' | 'createdAt'>;

export interface Transaction {
    id: string;
    date: string; // ISO string
    type: 'deposito' | 'saque' | 'operacao';
    description: string;
    amount: number;
    contingenteId: string;
    contingenteNome: string;
}