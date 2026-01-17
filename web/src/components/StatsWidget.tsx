import React from 'react';
import type { StoreStats } from '../appTypes';
import { TrendingUp, Package, DollarSign } from 'lucide-react';

interface StatsWidgetProps {
    stats: StoreStats[];
    loading: boolean;
}

export const StatsWidget: React.FC<StatsWidgetProps> = ({ stats, loading }) => {
    if (loading) {
        return <div className="animate-pulse h-32 bg-gray-200 rounded-xl mb-8"></div>;
    }

    const totalValue = stats.reduce((acc, s) => acc + s.totalInventoryValue, 0);
    const totalProducts = stats.reduce((acc, s) => acc + s.productCount, 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                    <DollarSign size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Total Inventory Value</p>
                    <p className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                    <Package size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{totalProducts.toLocaleString()}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                    <TrendingUp size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Active Stores</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.length}</p>
                </div>
            </div>
        </div>
    );
};
