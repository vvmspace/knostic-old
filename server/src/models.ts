export interface Store {
    id: string;
    name: string;
    location: string;
}

export interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
    // Removed storeId and stock
}

export interface Inventory {
    storeId: string;
    productId: string;
    stock: number;
}
