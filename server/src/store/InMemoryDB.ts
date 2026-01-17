import { Store, Product, Inventory } from '../models';
import { v4 as uuidv4 } from 'uuid';

export class InMemoryDB {
    private static instance: InMemoryDB;
    private stores: Map<string, Store> = new Map();
    private products: Map<string, Product> = new Map();
    // Key: `${storeId}:${productId}`
    private inventory: Map<string, Inventory> = new Map();

    private constructor() {
        this.seed();
    }

    public static getInstance(): InMemoryDB {
        if (!InMemoryDB.instance) {
            InMemoryDB.instance = new InMemoryDB();
        }
        return InMemoryDB.instance;
    }

    private seed() {
        // Seed Stores
        const storesData = [
            { name: 'Downtown Tech Hub', location: '123 Main St' },
            { name: 'Suburban Gadgets', location: '456 Elm Ave' },
            { name: 'City Electronics', location: '789 Broadway' }
        ];

        const storeIds: string[] = [];
        storesData.forEach(s => {
            const id = uuidv4();
            storeIds.push(id);
            this.stores.set(id, { id, ...s });
        });

        // Seed Products & Inventory
        const categories = ['Laptops', 'Phones', 'Accessories'];
        for (let i = 0; i < 20; i++) { // Limit products, spread them out
            const id = uuidv4();
            const category = categories[Math.floor(Math.random() * categories.length)];
            const price = Math.floor(Math.random() * 2000) + 50;

            // Create Product
            const product: Product = {
                id,
                name: `${category} model ${i + 1}`,
                category,
                price
            };
            this.products.set(id, product);

            // Assign to 1-3 random stores
            const numStores = Math.floor(Math.random() * 3) + 1;
            const shuffledStores = [...storeIds].sort(() => 0.5 - Math.random());
            const selectedStores = shuffledStores.slice(0, numStores);

            selectedStores.forEach(storeId => {
                const stock = Math.floor(Math.random() * 50) + 1;
                this.inventory.set(`${storeId}:${id}`, {
                    storeId,
                    productId: id,
                    stock
                });
            });
        }
        console.log(`Seeded ${this.stores.size} stores, ${this.products.size} products, ${this.inventory.size} inventory records.`);
    }

    // Store Operations
    getAllStores(): Store[] {
        return Array.from(this.stores.values());
    }

    getStoreById(id: string): Store | undefined {
        return this.stores.get(id);
    }

    createStore(data: Omit<Store, 'id'>): Store {
        const id = uuidv4();
        const store = { id, ...data };
        this.stores.set(id, store);
        return store;
    }

    updateStore(id: string, updates: Partial<Store>): Store | undefined {
        const store = this.stores.get(id);
        if (!store) return undefined;
        const updated = { ...store, ...updates };
        this.stores.set(id, updated);
        return updated;
    }

    // Product Operations
    getAllProducts(filters: { category?: string, minPrice?: number, maxPrice?: number }): Product[] {
        let result = Array.from(this.products.values());

        if (filters.category) {
            result = result.filter(p => p.category === filters.category);
        }
        if (filters.minPrice !== undefined) {
            result = result.filter(p => p.price >= filters.minPrice!);
        }
        if (filters.maxPrice !== undefined) {
            result = result.filter(p => p.price <= filters.maxPrice!);
        }

        return result;
    }

    getProductById(id: string): Product | undefined {
        return this.products.get(id);
    }

    createProduct(data: Omit<Product, 'id'>): Product {
        const id = uuidv4();
        const product = { id, ...data };
        this.products.set(id, product);
        return product;
    }

    updateProduct(id: string, updates: Partial<Product>): Product | undefined {
        const product = this.products.get(id);
        if (!product) return undefined;
        const updated = { ...product, ...updates };
        this.products.set(id, updated);
        return updated;
    }

    deleteProduct(id: string): boolean {
        // Also clean up inventory
        Array.from(this.inventory.entries()).forEach(([key, inv]) => {
            if (inv.productId === id) this.inventory.delete(key);
        });
        return this.products.delete(id);
    }

    // Inventory Operations
    getInventoryByProduct(productId: string): Inventory[] {
        return Array.from(this.inventory.values()).filter(i => i.productId === productId);
    }

    getInventoryByStore(storeId: string): Inventory[] {
        return Array.from(this.inventory.values()).filter(i => i.storeId === storeId);
    }

    setInventory(storeId: string, productId: string, stock: number) {
        if (stock < 0) return; // Prevent negative stock
        this.inventory.set(`${storeId}:${productId}`, { storeId, productId, stock });
    }

    deleteInventory(storeId: string, productId: string) {
        this.inventory.delete(`${storeId}:${productId}`);
    }
}
