import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../api';
import { ChevronLeft, Edit2, Package, Tag, DollarSign, Store as StoreIcon, Plus, Save } from 'lucide-react';
import type { Product, Store, Inventory } from '../appTypes';

export const ProductDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [stores, setStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);

    // Inventory Management State
    const [newStoreId, setNewStoreId] = useState('');
    const [newStock, setNewStock] = useState(0);

    const fetchData = async () => {
        try {
            const [productRes, storesRes] = await Promise.all([
                api.get<Product>(`/products/${id}`),
                api.get<Store[]>('/stores')
            ]);
            setProduct(productRes.data);
            setStores(storesRes.data);
        } catch (e) {
            console.error(e);
            navigate('/');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id, navigate]);

    const handleUpdateStock = async (storeId: string, stock: number) => {
        if (!id) return;
        try {
            await api.post('/inventory', { storeId, productId: id, stock });
            fetchData(); // Refresh data to show changes
        } catch (e) {
            alert('Failed to update stock');
        }
    }

    if (loading) return <Layout><div>Loading...</div></Layout>;
    if (!product) return <Layout><div>Product not found</div></Layout>;

    const totalStock = product.inventory?.reduce((sum, i) => sum + i.stock, 0) || 0;
    const availableStoreIds = new Set(product.inventory?.map(i => i.storeId));

    return (
        <Layout>
            <button
                onClick={() => navigate(-1)}
                className="flex items-center text-indigo-600 mb-6 hover:text-indigo-800 font-medium"
            >
                <ChevronLeft size={20} /> Back
            </button>

            <div className="max-w-5xl mx-auto">
                {/* Product Header */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                    <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
                            <p className="text-gray-500 text-sm mt-1">ID: {product.id}</p>
                        </div>
                        <Link
                            to={`/products/${product.id}/edit`}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
                        >
                            <Edit2 size={16} /> Edit Details
                        </Link>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                                <Tag size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500">Category</h3>
                                <p className="text-lg font-semibold text-gray-900">{product.category}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                                <DollarSign size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500">Price</h3>
                                <p className="text-lg font-semibold text-gray-900">${product.price.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                                <Package size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500">Total Stock</h3>
                                <p className="text-lg font-semibold text-gray-900">{totalStock} units</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Inventory Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <StoreIcon className="text-indigo-600" /> Store Availability
                        </h2>
                    </div>

                    <div className="p-6 bg-gray-50 border-b border-gray-100">
                        <h3 className="text-sm font-medium text-gray-700 mb-3">Add to Store</h3>
                        <div className="flex gap-4 items-end">
                            <div className="flex-1">
                                <label className="block text-xs text-gray-500 mb-1">Select Store</label>
                                <select
                                    className="w-full rounded-lg border-gray-300 border p-2 text-sm"
                                    value={newStoreId}
                                    onChange={e => setNewStoreId(e.target.value)}
                                >
                                    <option value="">-- Choose Store --</option>
                                    {stores.filter(s => !availableStoreIds.has(s.id)).map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-32">
                                <label className="block text-xs text-gray-500 mb-1">Initial Stock</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="w-full rounded-lg border-gray-300 border p-2 text-sm"
                                    value={newStock}
                                    onChange={e => setNewStock(Number(e.target.value))}
                                />
                            </div>
                            <button
                                onClick={() => {
                                    if (newStoreId) {
                                        handleUpdateStock(newStoreId, newStock);
                                        setNewStoreId('');
                                        setNewStock(0);
                                    }
                                }}
                                disabled={!newStoreId}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                            >
                                <Plus size={16} /> Add
                            </button>
                        </div>
                    </div>

                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-white text-gray-900 font-semibold border-b border-gray-200">
                            <tr>
                                <th className="p-4">Store Location</th>
                                <th className="p-4">Stock Level</th>
                                <th className="p-4">Update Stock</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {product.inventory?.length === 0 ? (
                                <tr><td colSpan={3} className="p-8 text-center text-gray-400">Not available in any stores</td></tr>
                            ) : (
                                product.inventory?.map(inv => (
                                    <tr key={inv.storeId} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">
                                            <Link to={`/stores/${inv.storeId}`} className="hover:underline hover:text-indigo-600">
                                                {inv.storeName || 'Unknown Store'}
                                            </Link>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium ${inv.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                {inv.stock} units
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    className="w-20 rounded border border-gray-300 p-1 text-xs"
                                                    defaultValue={inv.stock}
                                                    onBlur={(e) => {
                                                        const val = Number(e.target.value);
                                                        if (val !== inv.stock) handleUpdateStock(inv.storeId, val);
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            const val = Number(e.currentTarget.value);
                                                            if (val !== inv.stock) handleUpdateStock(inv.storeId, val);
                                                        }
                                                    }}
                                                />
                                                <span className="text-xs text-gray-400">Enter to save</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};
