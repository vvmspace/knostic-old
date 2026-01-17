import React, { useEffect, useState } from 'react';
import api from '../api';
import type { Store } from '../appTypes';
import { MapPin, ShoppingBag, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const StoreList: React.FC = () => {
    const navigate = useNavigate();
    const [stores, setStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/stores')
            .then(res => setStores(res.data))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-gray-500">Loading stores...</div>;

    return (
        <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ShoppingBag className="text-indigo-600" /> Stores
                </h2>
                <button
                    onClick={() => navigate('/stores/new')}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={16} /> Add Store
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stores.map(store => (
                    <div key={store.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group relative">
                        <Link to={`/stores/${store.id}`} className="absolute inset-0" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">{store.name}</h3>
                        <div className="flex items-center text-gray-500 text-sm">
                            <MapPin size={16} className="mr-1" />
                            {store.location}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
