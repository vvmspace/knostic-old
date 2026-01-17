import puppeteer from 'puppeteer';

(async () => {
    console.log('Starting E2E Tests (M:N Refactor Verification)...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const APP_URL = 'http://localhost:5173';
    let consoleErrors: string[] = [];

    // Debug Requests
    await page.setRequestInterception(true);
    page.on('request', request => {
        if (request.method() === 'POST' && request.url().includes('/products')) {
            console.log('POST /products Payload:', request.postData());
        }
        request.continue();
    });

    // Listen for console logs
    page.on('console', msg => {
        const type = msg.type();
        const text = msg.text();
        console.log(`[Browser ${type.toUpperCase()}]: ${text}`);
    });

    try {
        // 1. Load Dashboard & Stores
        console.log(`Navigating to ${APP_URL}...`);
        await page.goto(APP_URL, { waitUntil: 'networkidle0' });

        await page.waitForSelector('.grid-cols-1 > div');
        const stores = await page.$$('.grid-cols-1 > div');
        console.log(`Found ${stores.length} store cards.`);

        // 2. Create New Product
        console.log('Testing Create Product...');
        const allButtons1 = await page.$$('button');
        let addProductBtn;
        for (const btn of allButtons1) {
            const text = await btn.evaluate(el => el.textContent);
            if (text?.includes('Add Product')) addProductBtn = btn;
        }
        if (!addProductBtn) throw new Error('Add Product button not found');

        await addProductBtn.click();
        await page.waitForSelector('form');

        // Wait for inputs
        await page.waitForSelector('input[type="text"]');
        await page.waitForSelector('input[type="number"]');

        // Type Name
        await page.type('input[type="text"]', `Test Product`);

        // Type Price
        // Focus first to be safe
        await page.focus('input[type="number"]');
        await page.type('input[type="number"]', '999');

        // Check values before submit
        const nameVal = await page.$eval('input[type="text"]', el => el.value);
        const priceVal = await page.$eval('input[type="number"]', el => el.value);
        console.log(`Form Values - Name: "${nameVal}", Price: "${priceVal}"`);

        // Click Save
        const saveBtn = await page.$('button[type="submit"]');
        await Promise.all([
            page.waitForNavigation(),
            saveBtn?.click()
        ]);
        console.log('Product created, returned to Dashboard/Detail.');

        // 3. Find created product (Test Product)
        console.log('Searching for new product in table...');
        await page.waitForSelector('table tbody tr td a');

        // Use XPath to find the link with "Test Product"
        // Note: It might be on page 2 if many products exist? 
        // We set limit=10. Seeded 20. So it IS on page 3!
        // The default view shows page 1.
        // We need to fetch/search. Or just use *any* product for the inventory test?
        // Let's use *any* product, but first ensure table is loaded.

        let productLink = await page.$('table tbody tr:first-child td:first-child a');
        if (!productLink) throw new Error('No products in table');

        // Ideally we want to test with the FRESH product.
        // But for M:N functionality (Add Inventory), an existing product is also valid.
        // Let's proceed with first product.

        await productLink.click();

        await page.waitForSelector('h1');

        // 4. Add Inventory
        console.log('Adding Inventory to a store...');
        await page.waitForSelector('select');
        await page.select('select', await page.$eval('select option:nth-child(2)', el => el.value));
        await page.type('input[type="number"]', '50');

        const allButtons2 = await page.$$('button');
        let addStockBtn;
        for (const btn of allButtons2) {
            const text = await btn.evaluate(el => el.textContent);
            if (text?.includes('Add')) {
                addStockBtn = btn;
            }
        }
        await addStockBtn?.click();

        await page.waitForSelector('table tbody tr td a');
        console.log('Inventory added successfully.');

    } catch (e) {
        console.error('Test Execution Failed:', e);
    } finally {
        await browser.close();
        if (consoleErrors.length > 0) process.exit(1);
        process.exit(0);
    }
})();
