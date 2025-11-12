import React, { useEffect, useRef } from 'react';
import { DateFilter } from '../App';

interface DashboardData {
    initialBankroll: number;
    currentTotalBalance: number;
    totalProfit: number;
    roi: number;
    totalCompletedEntries: number;
    totalProfilesCreated: number;
    chartData: {
        labels: string[];
        data: number[];
    };
}

interface DashboardViewProps {
    data: DashboardData;
    dateFilter: DateFilter;
    onDateFilterChange: (filter: DateFilter) => void;
}

// Chart.js is loaded via a script tag, so we need to tell TypeScript it exists on the window object.
declare var Chart: any;

export const DashboardView: React.FC<DashboardViewProps> = ({ data, dateFilter, onDateFilterChange }) => {
    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const chartInstance = useRef<any>(null); // To hold the chart instance

    useEffect(() => {
        if (chartRef.current && data) {
            // Destroy the previous chart instance before creating a new one
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            if (!ctx) return;

            chartInstance.current = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.chartData.labels,
                    datasets: [{
                        label: 'Lucro Cumulativo (R$)',
                        data: data.chartData.data,
                        borderColor: '#48bb78', // green-400
                        backgroundColor: 'rgba(72, 187, 120, 0.2)',
                        borderWidth: 2,
                        tension: 0.1,
                        fill: true,
                        pointBackgroundColor: '#48bb78',
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: '#e0e0e0' } },
                        tooltip: {
                            backgroundColor: '#1f1f1f',
                            titleColor: '#e0e0e0',
                            bodyColor: '#e0e0e0',
                            borderColor: '#333',
                            borderWidth: 1,
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            ticks: { color: '#9ca3af' }, // gray-400
                            grid: { color: 'rgba(255, 255, 255, 0.1)' }
                        },
                        x: {
                            ticks: { color: '#9ca3af' }, // gray-400
                            grid: { color: 'rgba(255, 255, 255, 0.1)' }
                        }
                    }
                }
            });
        }
        
        // Cleanup function to destroy the chart on component unmount
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data.chartData]); // Re-run effect when chartData changes

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h2 className="text-xl font-semibold text-white">Dashboard</h2>
                <DateFilterControl activeFilter={dateFilter} onChange={onDateFilterChange} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <KpiCard title="Banca Inicial (Global)" value={`R$ ${data.initialBankroll.toFixed(2)}`} />
                <KpiCard title="Saldo Atual (Global)" value={`R$ ${data.currentTotalBalance.toFixed(2)}`} valueColor="text-blue-400" />
                <KpiCard title="Lucro (Operações)" value={`R$ ${data.totalProfit.toFixed(2)}`} valueColor={data.totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}/>
                <KpiCard title="ROI (s/ Banca Inicial)" value={`${data.roi.toFixed(2)}%`} valueColor={data.roi >= 0 ? 'text-green-400' : 'text-red-400'}/>
                <KpiCard title="Entradas Concluídas" value={String(data.totalCompletedEntries)} />
                <KpiCard title="Perfis Criados (Total)" value={String(data.totalProfilesCreated)} />
            </div>
            <div className="card p-4">
                <h3 className="text-lg font-semibold text-white mb-4">Lucro Cumulativo (Operações)</h3>
                <div className="relative h-72">
                    <canvas ref={chartRef}></canvas>
                </div>
            </div>
        </div>
    );
};

interface KpiCardProps {
    title: string;
    value: string;
    valueColor?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, valueColor = 'text-white' }) => (
    <div className="card p-4">
        <label className="text-sm font-medium text-gray-400">{title}</label>
        <p className={`text-2xl font-bold ${valueColor}`}>{value}</p>
    </div>
);

const DateFilterControl: React.FC<{ activeFilter: DateFilter, onChange: (filter: DateFilter) => void }> = ({ activeFilter, onChange }) => {
    const filters: { label: string; value: DateFilter }[] = [
        { label: '7D', value: '7d' },
        { label: '30D', value: '30d' },
        { label: '1A', value: '1y' },
        { label: 'Tudo', value: 'all' },
    ];
    return (
        <div className="flex items-center bg-gray-900-custom rounded-lg p-1 space-x-1">
            {filters.map(filter => (
                <button 
                    key={filter.value}
                    onClick={() => onChange(filter.value)}
                    className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors duration-200 ${
                        activeFilter === filter.value ? 'bg-green-600 text-white' : 'text-gray-400 hover:bg-gray-700'
                    }`}
                >
                    {filter.label}
                </button>
            ))}
        </div>
    );
};