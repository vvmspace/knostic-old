import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../api';
import { ChevronLeft } from 'lucide-react';
import type { Store } from '../appTypes';

export const StoreFormPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [formData, setFormData] = useState({
        name: '',
        location: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit && id) {
            setLoading(true);
            api.get<Store>(`/stores/${id}`)
                .then(res => {
                    setFormData({
                        name: res.data.name,
                        location: res.data.location
                    });
                })
                .catch(() => setError('Failed to load store'))
                .finally(() => setLoading(false));
        }
    }, [id, isEdit]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isEdit) {
                await api.patch(`/stores/${id}`, formData);
            } else {
                await api.post('/stores', formData);
            }
            navigate('/');
        } catch (err) {
            setError('Failed to save store. Please check your inputs.');
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEdit) return <Layout><div>Loading...</div></Layout>;

    return (
        <Layout>
            <button
                onClick={() => navigate('/')}
                className="flex items-center text-indigo-600 mb-6 hover:text-indigo-800 font-medium"
            >
                <ChevronLeft size={20} /> Back to Dashboard
            </button>

            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{isEdit ? 'Edit Store' : 'Add New Store'}</h2>

                {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                        <input
                            type="text"
                            required
                            className="w-full rounded-lg border-gray-300 border p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input
                            type="text"
                            required
                            className="w-full rounded-lg border-gray-300 border p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Store'}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};
