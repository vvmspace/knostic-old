export interface Store {
    id: string;
    name: string;
    location: string;
}

export interface Inventory {
    storeId: string;
    productId: string;
    stock: number;
    storeName?: string; // Optional for UI convenience
}

export interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
    inventory?: Inventory[];
    totalStock?: number;
}

export interface ProductResponse {
    data: Product[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface StoreStats {
    storeId: string;
    storeName: string;
    productCount: number;
    totalInventoryValue: number;
}
