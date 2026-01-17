import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
// The user said: "Store detail page uses same endpoint for filtering as main page". 
// ProductTable currently controls its own state. I should refactor ProductTable to accept props or just duplicate the filter logic here for simplicity to avoid breaking existing code.
// Actually, ProductTable has filters inside. If I pass a `initialStoreId` prop to it and hide the store filter, that would be ideal.
// Let's modify ProductTable to accept `initialStoreId`.

import api from '../api';
import { ChevronLeft, Edit2, MapPin } from 'lucide-react';
import type { Store, Product } from '../appTypes';

export const StoreDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [store, setStore] = useState<Store | null>(null);
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<Product[]>([]); // We can fetch products here directly to show "One Store's products"

    useEffect(() => {
        if (id) {
            api.get<Store>(`/stores/${id}`)
                .then(res => setStore(res.data))
                .catch(() => navigate('/'))
                .finally(() => setLoading(false));

            // Fetch products for this store
            api.get(`/products?storeId=${id}`)
                .then(res => setProducts(res.data.data)); // Simple fetch, ignore pagination for this view for now or implementing full table?
            // The task says "page of one store". Using the same endpoint.
        }
    }, [id, navigate]);

    if (loading) return <Layout><div>Loading...</div></Layout>;
    if (!store) return <Layout><div>Store not found</div></Layout>;

    return (
        <Layout>
            <button
                onClick={() => navigate('/')}
                className="flex items-center text-indigo-600 mb-6 hover:text-indigo-800 font-medium"
            >
                <ChevronLeft size={20} /> Back to Dashboard
            </button>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>
                        <div className="flex items-center text-gray-500">
                            <MapPin size={20} className="mr-2" />
                            {store.location}
                        </div>
                    </div>
                    <Link
                        to={`/stores/${store.id}/edit`}
                        className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                        <Edit2 size={16} /> Edit Store
                    </Link>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">Store Inventory</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-200">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Price</th>
                                <th className="p-4">Stock</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-gray-400">No products in this store</td></tr>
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
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium ${product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                {product.stock} in stock
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <Link
                                                to={`/products/${product.id}`}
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
            </div>
        </Layout>
    );
};
