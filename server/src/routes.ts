import { Router, Request, Response } from 'express';
import { InMemoryDB } from './store/InMemoryDB';

const router = Router();
const db = InMemoryDB.getInstance();

// Stores
router.get('/stores', (req: Request, res: Response) => {
    const stores = db.getAllStores();
    res.json(stores);
});

router.get('/stores/:id', (req: Request, res: Response) => {
    const store = db.getStoreById(req.params.id as string);
    if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
    }
    res.json(store);
});

router.post('/stores', (req: Request, res: Response) => {
    if (!req.body.name || !req.body.location) {
        res.status(400).json({ error: 'Name and location are required' });
        return;
    }
    const newStore = db.createStore({
        name: req.body.name,
        location: req.body.location
    });
    res.status(201).json(newStore);
});

router.patch('/stores/:id', (req: Request, res: Response) => {
    const updated = db.updateStore(req.params.id as string, req.body);
    if (!updated) {
        res.status(404).json({ error: 'Store not found' });
        return;
    }
    res.json(updated);
});

// Products
router.get('/products', (req: Request, res: Response) => {
    const { storeId, category, minPrice, maxPrice, page, limit } = req.query;

    let products = db.getAllProducts({
        category: category as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined
    });

    // Augment with inventory data and Filter by store if needed
    let productsWithStock = products.map(p => {
        const inventory = db.getInventoryByProduct(p.id);
        const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
        return { ...p, totalStock, inventory }; // Include summary or full inventory? Full for now is fine for small apps
    });

    if (storeId) {
        // Filter products that are in the specific store
        productsWithStock = productsWithStock.filter(p =>
            p.inventory.some(i => i.storeId === storeId)
        );
    }

    // Pagination
    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 10;
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;

    const paginatedProducts = productsWithStock.slice(startIndex, endIndex);

    res.json({
        data: paginatedProducts, // Returns Product & { totalStock, inventory }
        meta: {
            total: productsWithStock.length,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(productsWithStock.length / limitNum)
        }
    });
});

router.get('/products/:id', (req: Request, res: Response) => {
    const product = db.getProductById(req.params.id as string);
    if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
    }
    const inventory = db.getInventoryByProduct(product.id);

    // Enrich inventory with store names
    const enrichedInventory = inventory.map(inv => {
        const store = db.getStoreById(inv.storeId);
        return { ...inv, storeName: store?.name || 'Unknown' };
    });

    res.json({ ...product, inventory: enrichedInventory });
});

router.post('/products', (req: Request, res: Response) => {
    const { name, category, price } = req.body;

    if (!name || !category || price === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const newProduct = db.createProduct({ name, category, price });
    res.status(201).json(newProduct);
});

router.patch('/products/:id', (req: Request, res: Response) => {
    const updated = db.updateProduct(req.params.id as string, req.body);
    if (!updated) {
        res.status(404).json({ error: 'Product not found' });
        return;
    }
    res.json(updated);
});

router.delete('/products/:id', (req: Request, res: Response) => {
    const success = db.deleteProduct(req.params.id as string);
    if (!success) {
        res.status(404).json({ error: 'Product not found' });
        return;
    }
    res.status(204).send();
});

// Inventory Management
router.post('/inventory', (req: Request, res: Response) => {
    const { storeId, productId, stock } = req.body;

    if (!storeId || !productId || stock === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    // Verify exists
    if (!db.getStoreById(storeId) || !db.getProductById(productId)) {
        res.status(404).json({ error: 'Store or Product not found' });
        return;
    }

    db.setInventory(storeId, productId, Number(stock));
    res.json({ message: 'Inventory updated' });
});

// Stats
router.get('/stats/store-value', (req: Request, res: Response) => {
    const stores = db.getAllStores();
    const stats = stores.map(store => {
        const inventory = db.getInventoryByStore(store.id);
        const totalValue = inventory.reduce((sum, item) => {
            const product = db.getProductById(item.productId);
            return sum + (product ? (product.price * item.stock) : 0);
        }, 0);

        return {
            storeId: store.id,
            storeName: store.name,
            productCount: inventory.length,
            totalInventoryValue: totalValue
        };
    });
    res.json(stats);
});

export default router;
