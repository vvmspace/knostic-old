import puppeteer from 'puppeteer';

(async () => {
    console.log('Starting E2E Tests...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const APP_URL = 'http://localhost:5173';
    let consoleErrors: string[] = [];

    // Listen for console logs
    page.on('console', msg => {
        const type = msg.type();
        const text = msg.text();
        console.log(`[Browser ${type.toUpperCase()}]: ${text}`);
        if (type === 'error') {
            consoleErrors.push(text);
        }
    });

    page.on('pageerror', (err: any) => {
        console.log(`[Browser PageError]: ${err.toString()}`);
        consoleErrors.push(err.toString());
    });

    try {
        // 1. Load Dashboard
        console.log(`Navigating to ${APP_URL}...`);
        await page.goto(APP_URL, { waitUntil: 'networkidle0' });

        // 2. Check Store List
        await page.waitForSelector('.grid-cols-1 > div');
        const stores = await page.$$('.grid-cols-1 > div');
        console.log(`Found ${stores.length} store cards.`);
        if (stores.length === 0) throw new Error('No stores rendered');

        // 3. Test Store Detail Navigation
        console.log('Testing Store Detail navigation...');
        const firstStore = await page.$('.grid-cols-1 > div:first-child a');
        if (!firstStore) throw new Error('Store link not found');

        await Promise.all([
            page.waitForNavigation(),
            firstStore.click()
        ]);

        const storeTitle = await page.$eval('main h1', el => el.textContent);
        console.log(`Store Page Title: ${storeTitle}`);
        if (!storeTitle) throw new Error('Store detail title not found');

        // 4. Test Back to Dashboard
        await Promise.all([
            page.waitForNavigation(),
            page.click('button')
        ]);

        // 5. Test Product Detail Navigation
        console.log('Testing Product Detail navigation...');
        await page.waitForSelector('table tbody tr:first-child td:first-child a');
        const productLink = await page.$('table tbody tr:first-child td:first-child a');
        if (!productLink) throw new Error('Product link not found');

        await productLink.click();

        // Wait for unique element on Product Detail page
        await page.waitForSelector('.bg-indigo-100', { visible: true, timeout: 5000 });

        const productTitle = await page.$eval('main h1', el => el.textContent);
        console.log(`Product Page Title: ${productTitle}`);
        if (!productTitle) throw new Error('Product detail title not found');

        // 6. Test Edit Product from Detail Page
        const editBtn = await page.$('a[href*="/edit"]');
        if (!editBtn) throw new Error('Edit button on detail page not found');

        await editBtn.click();
        await page.waitForSelector('main h2', { visible: true });

        const formTitle = await page.$eval('main h2', el => el.textContent);
        console.log(`Edit Page Title: ${formTitle}`);
        if (!formTitle?.includes('Edit Product')) throw new Error('Failed to reach Edit page');

        // 7. Test Store Select State (Bug Fix Verification)
        await page.waitForSelector('select');
        const selects = await page.$$('select');
        if (selects.length < 2) throw new Error('Could not find Category and Store selects');

        // Store Select is the second one
        const storeSelect = selects[1];

        // Check Value (Must be a UUID string, not "Laptops" or empty)
        const storeSelectValue = await storeSelect.evaluate(el => el.value);
        console.log(`Store Select Value: ${storeSelectValue}`);

        if (!storeSelectValue || storeSelectValue.length < 10) throw new Error('Store select should have a valid UUID selected');

        // Check Disabled State
        const isStoreDisabled = await storeSelect.evaluate(el => el.hasAttribute('disabled'));
        if (isStoreDisabled) throw new Error('Store select should NOT be disabled in Edit mode');

    } catch (e) {
        console.error('Test Execution Failed:', e);
        consoleErrors.push((e as Error).toString());
    } finally {
        await browser.close();

        console.log('\n--- Test Report ---');
        if (consoleErrors.length > 0) {
            console.error('TEST FAILED: Browser console errors detected.');
            consoleErrors.forEach(err => console.error(`- ${err}`));
            process.exit(1);
        } else {
            console.log('TEST PASSED: No browser console errors.');
            process.exit(0);
        }
    }
})();
