import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const BASE = 'http://127.0.0.1:8123';
const OUT = 'storage/app/qa';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

mkdirSync(OUT, { recursive: true });

// Each scenario signs in once; clear the login limiter so reruns stay green.
try {
    execSync('php artisan cache:clear', { cwd: process.cwd(), stdio: 'ignore' });
} catch {
    /* cache table may be absent; the limiter still works on the file store */
}

const checks = [];
const consoleErrors = [];
const pageErrors = [];

function check(name, pass, detail = '') {
    checks.push({ name, pass });
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

async function makePage({ width = 1366, height = 900, theme = 'light', reducedMotion = 'no-preference' } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion });

    await context.addInitScript((value) => {
        try {
            localStorage.setItem('pos-theme', value);
        } catch (error) {}
    }, theme);

    const page = await context.newPage();
    page.on('console', (msg) => {
        if (msg.type() === 'error' && !msg.text().includes('favicon')) {
            consoleErrors.push(`${width}px: ${msg.text()}`);
        }
    });
    page.on('pageerror', (error) => pageErrors.push(`${width}px: ${error.message}`));

    return { context, page };
}

async function signIn(page, login) {
    await page.goto(`${BASE}/login`);
    await page.waitForSelector('#login');
    await page.fill('#login', login);
    await page.fill('#password', 'password');
    await Promise.all([page.waitForURL('**/dashboard'), page.click('[data-auth-submit]')]);
    await page.waitForSelector('[data-dashboard]');
}

const loadedSelector = '[data-dashboard][data-loaded="true"]';

const num = (text) => Number(String(text).replace(/[₱,\s]/g, ''));

const layout = (page) =>
    page.evaluate(() => {
        const box = (selector) => {
            const el = document.querySelector(selector);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) };
        };

        return {
            kpis: box('[data-kpis]'),
            main: box('.dash-main'),
            bottom: box('.dash-bottom'),
            kpiSkeletons: document.querySelectorAll('[data-kpi] .skeleton').length,
            hintSkeletons: document.querySelectorAll('[data-kpi-hint] .skeleton').length,
            chartSkeleton: Boolean(document.querySelector('[data-chart-skeleton]')),
            busy: document.querySelector('[data-kpis]')?.getAttribute('aria-busy'),
            loaded: Boolean(document.querySelector('[data-dashboard][data-loaded="true"]')),
            canvasHidden: Boolean(document.querySelector('[data-trend-chart]')?.hidden),
        };
    });

const noOverflow = (page) =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

/* ==========================================================================
   1366 admin — skeleton first paint, count-up, panels, chart
   ========================================================================== */
{
    const { context, page } = await makePage();

    await page.route('**/dashboard/data', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        await route.continue();
    });

    await signIn(page, 'admin');

    const loading = await layout(page);

    check('loading: KPI skeletons paint before data', loading.kpiSkeletons === 6, String(loading.kpiSkeletons));
    check('loading: hint skeletons paint before data', loading.hintSkeletons === 6, String(loading.hintSkeletons));
    check('loading: chart skeleton paints before data', loading.chartSkeleton);
    check('loading: KPI section is busy', loading.busy === 'true');
    check('loading: dashboard not marked loaded yet', !loading.loaded);
    check('loading: trend chart is hidden until data', loading.canvasHidden);

    await page.waitForSelector(loadedSelector);

    const firstPaint = await page.evaluate(() => document.querySelector('[data-kpi="today_sales"]').textContent.trim());
    await page.waitForTimeout(850);
    const finalPaint = await page.evaluate(() => document.querySelector('[data-kpi="today_sales"]').textContent.trim());

    check('count-up: value animates through intermediate frames', num(firstPaint) < num(finalPaint) && num(firstPaint) >= 0, `${firstPaint} → ${finalPaint}`);

    const done = await layout(page);

    check('layout: KPI grid keeps its position while loading', loading.kpis.top === done.kpis.top, `${loading.kpis.top} → ${done.kpis.top}`);
    check('layout: KPI grid keeps its height while loading', Math.abs(loading.kpis.height - done.kpis.height) <= 2, `${loading.kpis.height} → ${done.kpis.height}`);
    check('layout: chart panel keeps its height while loading', loading.main.height === done.main.height, `${loading.main.height} → ${done.main.height}`);
    check('layout: bottom row does not jump while loading', Math.abs(loading.bottom.top - done.bottom.top) <= 2, `${loading.bottom.top} → ${done.bottom.top}`);
    check('loading: skeleton hints removed after data', done.hintSkeletons === 0, String(done.hintSkeletons));
    check('loading: chart skeleton removed after data', !done.chartSkeleton);
    check('loading: busy flag clears after data', done.busy === 'false');

    const panels = await page.evaluate(() => {
        const chart = document.querySelector('[data-trend-chart]');
        const dataset = chart?.__chart?.data.datasets[0]?.data ?? [];
        const kpis = [...document.querySelectorAll('[data-kpi]')].map((el) => ({
            key: el.dataset.kpi,
            text: el.textContent.trim(),
            value: el.dataset.value,
            fontVariant: getComputedStyle(el).fontVariantNumeric,
            skeleton: Boolean(el.querySelector('.skeleton')),
        }));
        const stock = [...document.querySelectorAll('[data-stock]')].map((el) => ({
            key: el.dataset.stock,
            text: el.textContent.trim(),
            href: el.closest('a')?.getAttribute('href') ?? '',
        }));
        const top = [...document.querySelectorAll('[data-top-list] .top-row')].map((row) => ({
            text: row.textContent.replace(/\s+/g, ' ').trim(),
            meter: parseFloat(row.querySelector('.meter > span')?.style.width ?? '0'),
        }));
        const rows = [...document.querySelectorAll('[data-tx-body] tr')].map((row) => row.children.length);
        const headers = [...document.querySelectorAll('[data-tx-table] thead th')].map((th) => th.textContent.trim());
        const actionLinks = [...document.querySelectorAll('.dash-actions a')].map((a) => ({
            label: a.textContent.trim(),
            href: a.getAttribute('href'),
        }));
        const grid = getComputedStyle(document.querySelector('[data-kpis]')).gridTemplateColumns.split(' ').length;
        const emptyArt = document.querySelectorAll('[data-empty] svg').length;

        return {
            kpis,
            stock,
            top,
            rows,
            headers,
            actionLinks,
            grid,
            emptyArt,
            kpiCards: document.querySelectorAll('.kpi-card').length,
            chartVisible: Boolean(chart) && !chart.hidden,
            chartRange: chart?.dataset.range,
            chartTheme: chart?.dataset.chartTheme,
            chartPoints: dataset.length,
            chartFirst: dataset[0],
            chartTokens: chart?.__chart?.$tokens,
            chartLabel: chart?.getAttribute('aria-label'),
            chartSummary: document.querySelector('[data-chart-summary]')?.textContent.trim(),
            chartCaption: document.querySelector('[data-trend-caption]')?.textContent.trim(),
            trendEmptyHidden: document.querySelector('[data-empty="trend"]').hidden,
            stockFoot: document.querySelector('[data-stock-foot]')?.textContent.trim(),
            activityCount: document.querySelectorAll('[data-activity-grid] .activity-card').length,
            activityAvatars: [...document.querySelectorAll('[data-activity-grid] .avatar')].map((a) => a.textContent.trim()),
            badgeCount: document.querySelectorAll('[data-tx-body] .badge-completed').length,
            shiftPanel: Boolean(document.querySelector('[data-shift]')),
        };
    });

    check('admin: six KPI cards', panels.kpiCards === 6, String(panels.kpiCards));
    check(
        'admin: KPI keys follow the management set',
        panels.kpis.map((k) => k.key).join(',') === 'today_sales,week_sales,month_sales,gross_profit,products,stock_value',
        panels.kpis.map((k) => k.key).join(','),
    );
    check('admin: every KPI shows a final value', panels.kpis.every((k) => k.value !== undefined && !k.skeleton));
    check('admin: currency KPIs are peso formatted', panels.kpis.filter((k) => !['products'].includes(k.key)).every((k) => /^₱[\d,]+\.\d{2}$/.test(k.text)), panels.kpis.map((k) => k.text).join(' | '));
    check('admin: KPI numbers use tabular figures', panels.kpis.every((k) => k.fontVariant.includes('tabular-nums')));
    check('admin: values match their formatted targets', panels.kpis.every((k) => Math.abs(num(k.text) - Number(k.value)) < 0.02), panels.kpis.map((k) => `${k.text}=${k.value}`).join(' '));
    check('admin: KPI grid is three columns at 1366', panels.grid === 3, String(panels.grid));

    check('admin: stock counts are 7 / 3 / 2', panels.stock.map((s) => s.text).join('/') === '7/3/2', panels.stock.map((s) => s.text).join('/'));
    check(
        'admin: stock tiles link to filtered products',
        ['available', 'low', 'out'].every((key) => panels.stock.find((s) => s.key === key)?.href.endsWith(`/products?status=${key}`)),
    );
    check('admin: stock footer states value at cost', /products healthy/.test(panels.stockFoot ?? '') && /at cost/.test(panels.stockFoot ?? ''), panels.stockFoot);

    check('admin: six top-selling rows', panels.top.length === 6, String(panels.top.length));
    check('admin: best seller meter is full', Math.round(panels.top[0]?.meter) === 100, String(panels.top[0]?.meter));
    check('admin: top sellers name products and units', panels.top.every((row) => /[a-z]/i.test(row.text) && /\d/.test(row.text)));

    check('admin: eight recent transactions', panels.rows.length === 8, String(panels.rows.length));
    check('admin: transaction columns are Receipt · Cashier · Items · Total · Status', panels.headers.join('|') === 'Receipt|Cashier|Items|Total|Status', panels.headers.join('|'));
    check('admin: every transaction row has five cells', panels.rows.every((count) => count === 5), panels.rows.join(','));
    check('admin: every transaction carries a Completed badge', panels.badgeCount === panels.rows.length, `${panels.badgeCount}/${panels.rows.length}`);

    check('admin: cashier activity shows three people', panels.activityCount === 3, String(panels.activityCount));
    check('admin: activity initials are rendered', panels.activityAvatars.join(',') === 'JR,MS,ZC', panels.activityAvatars.join(','));
    check('admin: quick actions are sale, receiving and product', panels.actionLinks.length === 3 && panels.actionLinks.map((a) => a.label).join('/') === 'New sale/Receive stock/Add product', panels.actionLinks.map((a) => a.label).join('/'));
    check('admin: quick actions target real routes', panels.actionLinks.every((a) => ['/pos', '/receiving', '/products'].some((path) => (a.href ?? '').endsWith(path))), JSON.stringify(panels.actionLinks));

    check('chart: canvas is visible after data', panels.chartVisible);
    check('chart: default range is daily', panels.chartRange === 'daily', panels.chartRange);
    check('chart: daily series has 14 points', panels.chartPoints === 14, String(panels.chartPoints));
    check('chart: caption matches the range', panels.chartCaption === 'Last 14 days', panels.chartCaption);
    check('chart: accessible label follows the range', (panels.chartLabel ?? '').includes('last 14 days'), panels.chartLabel);
    check('chart: text summary describes totals', /Sales trend/i.test(panels.chartSummary ?? '') && /Total ₱/.test(panels.chartSummary ?? ''), panels.chartSummary);
    check('chart: trend empty state stays hidden', panels.trendEmptyHidden);
    check('chart: theme tokens resolved', Boolean(panels.chartTokens?.grid) && Boolean(panels.chartTokens?.line), JSON.stringify(panels.chartTokens));
    check('chart: no hidden shift panel on admin', !panels.shiftPanel);
    check('empty: four illustrated empty states exist in the DOM', panels.emptyArt === 4, String(panels.emptyArt));
    check('page: no horizontal overflow at 1366', await noOverflow(page));

    /* Theme recolor ------------------------------------------------------- */
    const lightTokens = panels.chartTokens;

    await page.click('[data-theme-toggle]');
    await page.waitForFunction(() => document.querySelector('[data-trend-chart]')?.dataset.chartTheme === 'dark');
    await page.waitForTimeout(120);

    const dark = await page.evaluate(() => {
        const chart = document.querySelector('[data-trend-chart]');
        const body = getComputedStyle(document.body);

        return {
            tokens: chart.__chart.$tokens,
            theme: chart.dataset.chartTheme,
            gridOption: chart.__chart.options.scales.y.grid.color,
            tickOption: chart.__chart.options.scales.x.ticks.color,
            points: chart.__chart.data.datasets[0].data.length,
            pageBg: body.backgroundColor,
            htmlTheme: document.documentElement.getAttribute('data-theme'),
        };
    });

    check('theme: toggle switches to dark', dark.htmlTheme === 'dark', dark.htmlTheme);
    check('theme: chart reports dark', dark.theme === 'dark', dark.theme);
    check('theme: chart grid recolors', dark.tokens.grid === '#263248' && dark.gridOption === '#263248', `${lightTokens.grid} → ${dark.tokens.grid}`);
    check('theme: chart ticks recolor', dark.tickOption === dark.tokens.tick && dark.tokens.tick !== lightTokens.tick, dark.tickOption);
    check('theme: chart keeps its data after recolor', dark.points === 14, String(dark.points));
    const darkBg = dark.pageBg.match(/\d+/g)?.map(Number) ?? [255, 255, 255];

    check('theme: page background switches to the dark surface', darkBg[0] + darkBg[1] + darkBg[2] < 120 && darkBg[2] > darkBg[0], dark.pageBg);

    await page.screenshot({ path: `${OUT}/dash-admin-1366-dark.png`, fullPage: true });

    await page.click('[data-theme-toggle]');
    await page.waitForFunction(() => document.querySelector('[data-trend-chart]')?.dataset.chartTheme === 'light');
    await page.waitForTimeout(120);

    const relight = await page.evaluate(() => document.querySelector('[data-trend-chart]').__chart.$tokens.grid);

    check('theme: chart returns to light tokens', relight === '#e2e8f0', relight);

    /* Range switching ----------------------------------------------------- */
    await page.focus('[data-trend-range="weekly"]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);

    const weekly = await page.evaluate(() => {
        const chart = document.querySelector('[data-trend-chart]');
        const button = document.querySelector('[data-trend-range="weekly"]');

        return {
            range: chart.dataset.range,
            points: chart.__chart.data.labels.length,
            first: chart.__chart.data.labels[0],
            caption: document.querySelector('[data-trend-caption]').textContent.trim(),
            pressed: button.getAttribute('aria-pressed'),
            active: button.classList.contains('is-active'),
        };
    });

    check('range: keyboard selects weekly', weekly.range === 'weekly' && weekly.pressed === 'true' && weekly.active, JSON.stringify(weekly));
    check('range: weekly has 12 buckets', weekly.points === 12, String(weekly.points));
    check('range: weekly caption updates', weekly.caption === 'Last 12 weeks', weekly.caption);

    await page.focus('[data-trend-range="monthly"]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);

    const monthly = await page.evaluate(() => {
        const chart = document.querySelector('[data-trend-chart]');

        return {
            range: chart.dataset.range,
            points: chart.__chart.data.labels.length,
            first: chart.__chart.data.labels[0],
            caption: document.querySelector('[data-trend-caption]').textContent.trim(),
        };
    });

    check('range: keyboard selects monthly', monthly.range === 'monthly', monthly.range);
    check('range: monthly has 12 months', monthly.points === 12 && /\d{4}|[A-Z][a-z]{2} \d{2}/.test(monthly.first), `${monthly.points} / ${monthly.first}`);
    check('range: monthly caption updates', monthly.caption === 'Last 12 months', monthly.caption);

    await page.click('[data-trend-range="daily"]');
    await page.waitForTimeout(250);
    check('range: daily restores 14 points', await page.evaluate(() => document.querySelector('[data-trend-chart]').__chart.data.labels.length) === 14);

    await page.screenshot({ path: `${OUT}/dash-admin-1366-light.png`, fullPage: true });

    await context.close();
}

/* ==========================================================================
   Roles — cashier and inventory
   ========================================================================== */
{
    const { context, page } = await makePage();
    await signIn(page, 'cashier');
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(850);

    const cashier = await page.evaluate(() => {
        const kpis = [...document.querySelectorAll('[data-kpi]')].map((el) => ({
            key: el.dataset.kpi,
            text: el.textContent.trim(),
            value: Number(el.dataset.value),
        }));
        const rows = [...document.querySelectorAll('[data-tx-body] tr')].map((row) => row.children.length);
        const headers = [...document.querySelectorAll('[data-tx-table] thead th')].map((th) => th.textContent.trim());

        return {
            kpis,
            cards: document.querySelectorAll('.kpi-card').length,
            stockPanels: document.querySelectorAll('[data-stock]').length,
            activity: document.querySelectorAll('[data-activity-grid]').length,
            shiftName: document.querySelector('[data-shift-name]')?.textContent.trim(),
            shiftInitials: document.querySelector('[data-shift-initials]')?.textContent.trim(),
            shiftSales: document.querySelector('[data-shift-sales]')?.textContent.trim(),
            shiftOpened: document.querySelector('[data-shift-opened]')?.textContent.trim(),
            shiftWindow: document.querySelector('[data-shift-window]')?.textContent.trim(),
            shiftSkeletons: document.querySelectorAll('[data-shift] .skeleton').length,
            chartPoints: document.querySelector('[data-trend-chart]')?.__chart?.data.labels.length,
            rows,
            headers,
            actionLinks: [...document.querySelectorAll('.dash-actions a')].map((a) => a.textContent.trim()),
            topRows: document.querySelectorAll('[data-top-list] .top-row').length,
            hintSkeletons: document.querySelectorAll('[data-kpi-hint] .skeleton').length,
            tabular: [...document.querySelectorAll('.shift-stats dd, [data-kpi]')].every((el) => getComputedStyle(el).fontVariantNumeric.includes('tabular-nums')),
        };
    });

    check('cashier: three KPI cards', cashier.cards === 3, String(cashier.cards));
    check('cashier: KPI keys are personal', cashier.kpis.map((k) => k.key).join(',') === 'my_sales,my_transactions,my_average', cashier.kpis.map((k) => k.key).join(','));
    check('cashier: shift card names the user', cashier.shiftName === 'Jomar Reyes' && cashier.shiftInitials === 'JR', `${cashier.shiftName} / ${cashier.shiftInitials}`);
    check('cashier: shift sales match the personal KPI', cashier.shiftSales === cashier.kpis[0].text, `${cashier.shiftSales} vs ${cashier.kpis[0].text}`);
    check('cashier: shift shows its opening time', /Opened \d{1,2}:\d{2} [AP]M/.test(cashier.shiftOpened ?? ''), cashier.shiftOpened);
    check('cashier: shift window updates', /since/.test(cashier.shiftWindow ?? ''), cashier.shiftWindow);
    check('cashier: shift skeletons are replaced', cashier.shiftSkeletons === 0, String(cashier.shiftSkeletons));
    check('cashier: no stock health panel', cashier.stockPanels === 0, String(cashier.stockPanels));
    check('cashier: no cashier activity panel', cashier.activity === 0, String(cashier.activity));
    check('cashier: no skeleton hints', cashier.hintSkeletons === 0);
    check('cashier: chart still renders', cashier.chartPoints === 14, String(cashier.chartPoints));
    check('cashier: personal table drops the cashier column', cashier.headers.join('|') === 'Receipt|Items|Total|Status', cashier.headers.join('|'));
    check('cashier: personal rows have four cells', cashier.rows.length > 0 && cashier.rows.every((count) => count === 4), cashier.rows.join(','));
    check('cashier: personal totals add up to the shift sales', Math.abs(cashier.kpis[0].value - (await page.evaluate(() => [...document.querySelectorAll('[data-tx-body] .tx-total')].reduce((sum, el) => sum + Number(el.textContent.replace(/[₱,]/g, '')), 0)))) < 1.5);
    check('cashier: top sellers are limited to five', cashier.topRows === 5, String(cashier.topRows));
    check('cashier: only the new sale action is offered', cashier.actionLinks.join('/') === 'New sale', cashier.actionLinks.join('/'));
    check('cashier: money uses tabular figures', cashier.tabular);
    check('cashier: no horizontal overflow', await noOverflow(page));

    await page.screenshot({ path: `${OUT}/dash-cashier-1366-light.png`, fullPage: true });

    await context.close();
}

{
    const { context, page } = await makePage();
    await signIn(page, 'inventory');
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(850);

    const inventory = await page.evaluate(() => ({
        cards: document.querySelectorAll('.kpi-card').length,
        keys: [...document.querySelectorAll('[data-kpi]')].map((el) => el.dataset.kpi),
        reorderKpi: document.querySelector('[data-kpi="reorder"]')?.textContent.trim(),
        chart: document.querySelectorAll('[data-trend-chart]').length,
        trendPanel: document.querySelectorAll('.chart-panel').length,
        stockTiles: document.querySelectorAll('[data-stock]').length,
        wideTiles: Boolean(document.querySelector('.stock-tiles-wide')),
        reorderRows: [...document.querySelectorAll('[data-reorder-list] .reorder-row')].map((row) => ({
            cells: row.children.length,
            text: row.textContent.replace(/\s+/g, ' ').trim(),
            badge: row.querySelector('.badge-status')?.textContent.trim(),
        })),
        actions: [...document.querySelectorAll('.dash-actions a')].map((a) => a.textContent.trim()),
        hintSkeletons: document.querySelectorAll('[data-kpi-hint] .skeleton').length,
        activity: document.querySelectorAll('[data-activity-grid]').length,
        top: document.querySelectorAll('[data-top-list]').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));

    check('inventory: three stock KPI cards', inventory.cards === 3, String(inventory.cards));
    check('inventory: KPI keys are stock focused', inventory.keys.join(',') === 'products,reorder,stock_value', inventory.keys.join(','));
    check('inventory: reorder KPI equals five', inventory.reorderKpi === '5', inventory.reorderKpi);
    check('inventory: no sales chart', inventory.chart === 0 && inventory.trendPanel === 0, `${inventory.chart}/${inventory.trendPanel}`);
    check('inventory: stock tiles render wide', inventory.stockTiles === 3 && inventory.wideTiles, `${inventory.stockTiles}/${inventory.wideTiles}`);
    check('inventory: five reorder rows', inventory.reorderRows.length === 5, String(inventory.reorderRows.length));
    check('inventory: reorder rows show product, minimum and suggested quantity', inventory.reorderRows.every((row) => /min/.test(row.text) && /Order/.test(row.text) && row.cells === 3));
    check('inventory: out-of-stock rows sort first', inventory.reorderRows[0]?.badge === 'Out' && inventory.reorderRows[1]?.badge === 'Out', inventory.reorderRows.map((r) => r.badge).join(','));
    check('inventory: no sales or activity panels', inventory.activity === 0 && inventory.top === 0);
    check('inventory: actions are receiving and product entry', inventory.actions.join('/') === 'Receive stock/Add product', inventory.actions.join('/'));
    check('inventory: hints have no leftover skeletons', inventory.hintSkeletons === 0);
    check('inventory: no horizontal overflow', !inventory.overflow);

    await page.screenshot({ path: `${OUT}/dash-inventory-1366-light.png`, fullPage: true });

    /* Reorder empty state ------------------------------------------------- */
    await page.route('**/dashboard/data', async (route) => {
        const response = await route.fetch();
        const json = await response.json();
        json.reorder = [];
        await route.fulfill({ response, json });
    });
    await page.reload();
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(200);

    const reorderEmpty = await page.evaluate(() => ({
        emptyVisible: !document.querySelector('[data-empty="reorder"]').hidden,
        listHidden: document.querySelector('[data-reorder-list]').hidden,
        copy: document.querySelector('[data-empty="reorder"] strong').textContent.trim(),
        cta: document.querySelector('[data-empty="reorder"] a')?.getAttribute('href'),
    }));

    check('empty: reorder state appears when nothing needs ordering', reorderEmpty.emptyVisible && reorderEmpty.listHidden, JSON.stringify(reorderEmpty));
    check('empty: reorder state offers a CTA', Boolean(reorderEmpty.cta), reorderEmpty.cta);

    await context.close();
}

/* ==========================================================================
   Manager — full panels, then empty states across the board
   ========================================================================== */
{
    const { context, page } = await makePage();
    await signIn(page, 'manager');
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(850);

    const manager = await page.evaluate(() => ({
        cards: document.querySelectorAll('.kpi-card').length,
        chart: Boolean(document.querySelector('[data-trend-chart]')?.__chart),
        activity: document.querySelectorAll('[data-activity-grid] .activity-card').length,
        stock: document.querySelectorAll('[data-stock]').length,
        shift: Boolean(document.querySelector('[data-shift]')),
        headers: [...document.querySelectorAll('[data-tx-table] thead th')].map((th) => th.textContent.trim()),
        hintSkeletons: document.querySelectorAll('[data-kpi-hint] .skeleton').length,
    }));

    check('manager: six KPI cards', manager.cards === 6, String(manager.cards));
    check('manager: chart renders', manager.chart);
    check('manager: cashier activity and stock panels render', manager.activity === 3 && manager.stock === 3, `${manager.activity}/${manager.stock}`);
    check('manager: no shift card', !manager.shift);
    check('manager: full transaction columns', manager.headers.join('|') === 'Receipt|Cashier|Items|Total|Status', manager.headers.join('|'));
    check('manager: hints clean after load', manager.hintSkeletons === 0);

    /* Empty states -------------------------------------------------------- */
    await page.route('**/dashboard/data', async (route) => {
        const response = await route.fetch();
        const json = await response.json();

        json.trend.ranges = Object.fromEntries(
            ['daily', 'weekly', 'monthly'].map((range) => [range, { labels: [], values: [], total: 0 }]),
        );
        json.top = [];
        json.transactions = [];
        json.cashiers = [];
        json.kpis = json.kpis.map((kpi) => ({ ...kpi, value: 0, trend: 'flat', hint: 'No activity yet' }));

        await route.fulfill({ response, json });
    });
    await page.reload();
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(250);

    const empties = await page.evaluate(() => {
        const state = (panel) => {
            const box = document.querySelector(`[data-empty="${panel}"]`);
            return { visible: Boolean(box) && !box.hidden, svg: Boolean(box?.querySelector('svg')), cta: box?.querySelector('a')?.getAttribute('href') };
        };

        return {
            trend: state('trend'),
            top: state('top'),
            transactions: state('transactions'),
            cashiers: state('cashiers'),
            chartHidden: document.querySelector('[data-chart-box]').hidden,
            topHidden: document.querySelector('[data-top-list]').hidden,
            tableHidden: document.querySelector('[data-tx-table]').hidden,
            activityHidden: document.querySelector('[data-activity-grid]').hidden,
            kpiTexts: [...document.querySelectorAll('[data-kpi]')].map((el) => el.textContent.trim()),
        };
    });

    check('empty: trend panel swaps the chart for an illustration', empties.trend.visible && empties.chartHidden && empties.trend.svg);
    check('empty: top sellers show their empty state', empties.top.visible && empties.topHidden && empties.top.svg);
    check('empty: transactions show their empty state', empties.transactions.visible && empties.tableHidden && empties.transactions.svg);
    check('empty: cashier activity shows its empty state', empties.cashiers.visible && empties.activityHidden && empties.cashiers.svg);
    check('empty: every empty state keeps a CTA', [empties.trend, empties.top, empties.transactions, empties.cashiers].every((state) => Boolean(state.cta)));
    check('empty: zero KPIs format cleanly', empties.kpiTexts.filter((text) => /^₱0\.00$/.test(text)).length >= 3, empties.kpiTexts.join(' | '));

    await context.close();
}

/* ==========================================================================
   Reduced motion
   ========================================================================== */
{
    const { context, page } = await makePage({ reducedMotion: 'reduce' });
    await signIn(page, 'manager');
    await page.waitForSelector(loadedSelector);

    const reduced = await page.evaluate(() => {
        const values = [...document.querySelectorAll('[data-kpi]')].map((el) => ({
            text: el.textContent.trim(),
            value: Number(el.dataset.value),
            match: Math.abs(Number(el.textContent.replace(/[₱,]/g, '')) - Number(el.dataset.value)) < 0.02,
        }));

        return {
            values,
            kpiAnimation: getComputedStyle(document.querySelector('.kpi-card')).animationName,
            meterAnimation: getComputedStyle(document.querySelector('.top-list .meter > span')).animationName,
            chartAnimation: document.querySelector('[data-trend-chart]').__chart.options.animation,
        };
    });

    check('reduced motion: KPI values land immediately', reduced.values.every((item) => item.match), reduced.values.map((v) => v.text).join(' | '));
    check('reduced motion: KPI entrance animation is disabled', reduced.kpiAnimation === 'none', reduced.kpiAnimation);
    check('reduced motion: meter growth is disabled', reduced.meterAnimation === 'none', reduced.meterAnimation);
    check('reduced motion: chart animation is disabled', reduced.chartAnimation === false, String(reduced.chartAnimation));

    await context.close();
}

/* ==========================================================================
   Responsive widths — structure, overflow, screenshots
   ========================================================================== */
for (const { width, columns, name } of [
    { width: 1024, columns: 2, name: 'dash-admin-1024-light' },
    { width: 768, columns: 2, name: 'dash-admin-768-light' },
    { width: 390, columns: 1, name: 'dash-admin-390-light' },
]) {
    const { context, page } = await makePage({ width });
    await signIn(page, 'admin');
    await page.waitForSelector(loadedSelector);
    await page.waitForTimeout(850);

    const responsive = await page.evaluate(() => {
        const canvas = document.querySelector('[data-trend-chart]');
        const box = document.querySelector('[data-chart-box]');
        const table = document.querySelector('[data-tx-table]');

        return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            columns: getComputedStyle(document.querySelector('[data-kpis]')).gridTemplateColumns.split(' ').length,
            canvasWidth: Math.round(canvas.getBoundingClientRect().width),
            boxWidth: Math.round(box.getBoundingClientRect().width),
            rows: document.querySelectorAll('[data-tx-body] tr').length,
            chartVisible: !canvas.hidden,
        };
    });

    check(`${width}px: no page overflow`, !responsive.overflow);
    check(`${width}px: KPI grid uses ${columns} column(s)`, responsive.columns === columns, String(responsive.columns));
    check(`${width}px: chart fits its panel`, responsive.chartVisible && responsive.canvasWidth <= responsive.boxWidth + 1, `${responsive.canvasWidth}/${responsive.boxWidth}`);
    check(`${width}px: transactions render inside their card`, responsive.rows === 8, String(responsive.rows));

    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    await context.close();
}

/* ==========================================================================
   Console health
   ========================================================================== */
check('console: no runtime errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
check('console: no uncaught page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

await browser.close();

const failed = checks.filter((item) => !item.pass);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length) {
    console.log('Failures:');
    failed.forEach((item) => console.log(`  - ${item.name}`));
    process.exit(1);
}
