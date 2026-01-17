import React, { useEffect, useState } from 'react';
import api from '../api';
import type { Product, Store } from '../appTypes';
import { Filter, ChevronLeft, ChevronRight, Edit2, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const ProductTable: React.FC = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState<Product[]>([]);
    const [stores, setStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [selectedStore, setSelectedStore] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        // Fetch stores for filter dropdown
        api.get('/stores').then(res => setStores(res.data));
    }, []);

    useEffect(() => {
        setLoading(true);
        const params: any = { page, limit: 10 };
        if (selectedStore) params.storeId = selectedStore;
        if (category) params.category = category;

        api.get('/products', { params })
            .then(res => {
                setProducts(res.data.data);
                setTotalPages(res.data.meta.totalPages);
            })
            .finally(() => setLoading(false));
    }, [page, selectedStore, category]);

    const handleFilterChange = (setter: any) => (e: React.ChangeEvent<HTMLSelectElement>) => {
        setter(e.target.value);
        setPage(1); // Reset to page 1 on filter change
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-gray-800">Products</h2>

                <div className="flex flex-wrap gap-4 items-center">
                    <button
                        onClick={() => navigate('/products/new')}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                    >
                        <Plus size={16} /> Add Product
                    </button>

                    <div className="relative">
                        <select
                            value={selectedStore}
                            onChange={handleFilterChange(setSelectedStore)}
                            className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-2 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="">All Stores</option>
                            {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        <Filter size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                    </div>

                    <div className="relative">
                        <select
                            value={category}
                            onChange={handleFilterChange(setCategory)}
                            className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-2 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="">All Categories</option>
                            <option value="Laptops">Laptops</option>
                            <option value="Phones">Phones</option>
                            <option value="Accessories">Accessories</option>
                        </select>
                        <Filter size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-200">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Price</th>
                            <th className="p-4">Total Stock</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr>
                        ) : products.length === 0 ? (
                            <tr><td colSpan={5} className="p-8 text-center text-gray-400">No products found</td></tr>
                        ) : (
                            products.map(product => (
                                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">
                                        <Link to={`/products/${product.id}`} className="hover:text-indigo-600 hover:underline">
                                            {product.name}
                                        </Link>
                                    </td>
                                    <td className="p-4"><span className="px-2 py-1 bg-gray-100 rounded-md text-xs font-medium">{product.category}</span></td>
                                    <td className="p-4">${product.price.toLocaleString()}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${(product.totalStock || 0) < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                            {product.totalStock || 0} in stock
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <Link
                                            to={`/products/${product.id}/edit`}
                                            className="p-2 text-gray-400 hover:text-indigo-600 transition-colors inline-block"
                                        >
                                            <Edit2 size={16} />
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};
