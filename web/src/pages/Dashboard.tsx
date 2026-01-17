import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { StatsWidget } from '../components/StatsWidget';
import { StoreList } from '../components/StoreList';
import { ProductTable } from '../components/ProductTable';
import api from '../api';
import type { StoreStats } from '../appTypes';

export const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<StoreStats[]>([]);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        api.get('/stats/store-value')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoadingStats(false));
    }, []);

    return (
        <Layout>
            <div className="space-y-8">
                <StatsWidget stats={stats} loading={loadingStats} />
                <StoreList />
                <ProductTable />
            </div>
        </Layout>
    );
};
