import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:8123';
const OUT = 'storage/app/qa';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

mkdirSync(OUT, { recursive: true });

const checks = [];
const consoleErrors = [];

function check(name, pass, detail = '') {
    checks.push({ name, pass });
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

async function makePage({ width, height = 900, theme = null, reducedMotion = 'no-preference' }) {
    const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion,
    });

    if (theme) {
        await context.addInitScript((value) => {
            try {
                localStorage.setItem('pos-theme', value);
            } catch (error) {}
        }, theme);
    }

    const page = await context.newPage();
    page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(`${width}px: ${msg.text()}`);
    });
    page.on('pageerror', (error) => consoleErrors.push(`${width}px: ${error.message}`));

    return { context, page };
}

async function settle(page) {
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
        if (document.fonts?.ready) await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    await page.waitForTimeout(120);
}

async function signIn(page, login = 'admin', password = 'password') {
    await page.goto(`${BASE}/login`);
    await settle(page);
    await page.fill('#login', login);
    await page.fill('#password', password);
    await Promise.all([
        page.waitForURL('**/dashboard'),
        page.click('[data-auth-submit]'),
    ]);
    await settle(page);
}

async function signOut(page) {
    await page.click('.user-chip');
    await page.waitForTimeout(220);
    await Promise.all([
        page.waitForURL('**/login'),
        page.click('.user-menu form button[type="submit"]'),
    ]);
    await settle(page);
}

const rect = (page, selector) =>
    page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
    }, selector);

const noOverflow = (page) =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

function ratio(rgbA, rgbB) {
    const lum = ([r, g, b]) => {
        const f = (v) => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const a = lum(rgbA);
    const b = lum(rgbB);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/* ==========================================================================
   1366 — desktop, light + interactions
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await signIn(page);
    await page.waitForTimeout(220);

    const sidebar = await rect(page, '#appSidebar');
    check('1366: sidebar visible at 264px', sidebar && sidebar.x === 0 && Math.abs(sidebar.width - 264) < 1, JSON.stringify(sidebar));

    const topbar = await rect(page, '.app-topbar');
    check('1366: topbar 64px', topbar && Math.abs(topbar.height - 64) < 1, JSON.stringify(topbar));

    const navBg = await page.evaluate(() => getComputedStyle(document.querySelector('.app-sidebar')).backgroundColor);
    check('1366: sidebar navy', navBg === 'rgb(11, 31, 58)', navBg);

    const indicator = await page.evaluate(() => {
        const el = document.querySelector('.nav-list .nav-indicator');
        const link = document.querySelector('.nav-list .nav-link.active');
        const s = getComputedStyle(el);
        return { opacity: s.opacity, height: el.style.height, transform: el.style.transform, activeHeight: link?.offsetHeight };
    });
    check('1366: indicator tracks active link', indicator.opacity === '1' && indicator.height === '40px' && indicator.transform.includes('translateY'), JSON.stringify(indicator));

    const labels = await page.$$eval('.nav-label', (els) => els.map((el) => el.textContent.trim()));
    check('1366: admin sees all 22 pages', labels.length === 22, `${labels.length} labels`);
    check('1366: admin-only group visible', labels.includes('Users & Roles') && labels.includes('Backup'));

    const breadcrumb = await page.textContent('.app-breadcrumb');
    check('1366: breadcrumb shows Dashboard', /Dashboard/.test(breadcrumb));

    check('1366: no horizontal overflow', await noOverflow(page));

    const foot = await rect(page, '.sidebar-foot');
    check('1366: role chip pinned inside viewport', foot && foot.height > 0 && foot.y + foot.height <= 901, JSON.stringify(foot));

    const scrolled = await page.evaluate(() => {
        const nav = document.querySelector('.sidebar-nav');
        nav.scrollTop = nav.scrollHeight;
        return {
            overflow: nav.scrollHeight > nav.clientHeight,
            last: [...document.querySelectorAll('.nav-label')].at(-1)?.textContent.trim(),
        };
    });
    await page.waitForTimeout(120);
    const lastLink = await page.evaluate(() => {
        const link = [...document.querySelectorAll('.app-sidebar .nav-link')].at(-1);
        const r = link.getBoundingClientRect();
        return { text: link.textContent.trim(), bottom: r.bottom, top: r.top };
    });
    check('1366: long nav scrolls internally', scrolled.overflow && scrolled.last === 'Backup', JSON.stringify(scrolled));
    check('1366: last nav item reachable above the role chip', lastLink.bottom <= 900 && lastLink.top >= 0, JSON.stringify(lastLink));
    await page.evaluate(() => document.querySelector('.sidebar-nav').scrollTo(0, 0));

    const navContrast = await page.evaluate(() => {
        const nav = getComputedStyle(document.querySelector('.app-sidebar'));
        const link = getComputedStyle(document.querySelector('.app-sidebar .nav-link:not(.active)'));
        return { bg: nav.backgroundColor, fg: link.color };
    });
    const parse = (value) => value.match(/\d+/g).slice(0, 3).map(Number);
    const navRatio = ratio(parse(navContrast.fg), parse(navContrast.bg));
    check('1366: sidebar link contrast ≥ 4.5', navRatio >= 4.5, navRatio.toFixed(2));

    const notif = await page.evaluate(() => {
        const el = document.querySelector('.notif-count');
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, fg: s.color };
    });
    const notifRatio = ratio(parse(notif.fg), parse(notif.bg));
    check('1366: low-stock badge contrast ≥ 4.5', notifRatio >= 4.5, notifRatio.toFixed(2));

    await page.screenshot({ path: `${OUT}/shell-dashboard-1366-light.png`, fullPage: true });

    // Sticky topbar
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(120);
    const sticky = await rect(page, '.app-topbar');
    check('1366: topbar sticks to top when scrolled', Math.abs(sticky.y) < 1, `y=${sticky.y}`);
    await page.evaluate(() => window.scrollTo(0, 0));

    // Keyboard shell: skip link → brand → first nav link
    await page.keyboard.press('Tab');
    const firstFocus = await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName);
    check('1366: first Tab reaches skip link', /skip-link/.test(firstFocus), firstFocus);
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => document.activeElement?.getAttribute('class') || document.activeElement?.tagName);
    check('1366: second Tab reaches sidebar brand', /sidebar-brand/.test(second), second);

    // "/" focuses search, Escape blurs
    await page.keyboard.press('/');
    const slashFocus = await page.evaluate(() => document.activeElement?.matches('[data-search-input]'));
    check('1366: "/" focuses search', slashFocus);
    await page.keyboard.press('Escape');
    const blurred = await page.evaluate(() => !document.activeElement?.matches('[data-search-input]'));
    check('1366: Escape leaves search', blurred);

    await page.keyboard.press('Control+k');
    const ctrlFocus = await page.evaluate(() => document.activeElement?.matches('[data-search-input]'));
    check('1366: Ctrl+K focuses search', ctrlFocus);
    await page.keyboard.press('Escape');

    // Collapse and persist
    await page.click('#sidebarToggle');
    await page.waitForTimeout(320);
    const collapsed = await rect(page, '#appSidebar');
    const collapsedState = await page.evaluate(() => ({
        attr: document.documentElement.getAttribute('data-sidebar'),
        stored: localStorage.getItem('pos-sidebar'),
        pressed: document.getElementById('sidebarToggle').getAttribute('aria-pressed'),
        labelsHidden: getComputedStyle(document.querySelector('.nav-label')).display === 'none',
        label: document.getElementById('sidebarToggle').getAttribute('aria-label'),
    }));
    check('1366: collapse shrinks sidebar to 76px', Math.abs(collapsed.width - 76) < 1, JSON.stringify(collapsed));
    check('1366: collapse state persisted + announced', collapsedState.attr === 'collapsed' && collapsedState.stored === 'collapsed' && collapsedState.pressed === 'true' && collapsedState.labelsHidden, JSON.stringify(collapsedState));
    check('1366: toggle relabels to Expand', collapsedState.label === 'Expand sidebar', collapsedState.label);

    const linkName = await page.evaluate(() => document.querySelector('.app-sidebar .nav-link').getAttribute('aria-label'));
    check('1366: collapsed links keep accessible names', Boolean(linkName), linkName);

    const iconBox = await rect(page, '.app-sidebar .nav-link .nav-icon');
    check('1366: collapsed icons centred', iconBox && iconBox.x > 20, JSON.stringify(iconBox));

    await page.screenshot({ path: `${OUT}/shell-sidebar-collapsed-1366.png`, fullPage: true });

    await page.reload();
    await settle(page);
    const persisted = await rect(page, '#appSidebar');
    check('1366: collapsed width survives reload', Math.abs(persisted.width - 76) < 1, JSON.stringify(persisted));

    await page.click('#sidebarToggle');
    await page.waitForTimeout(320);
    const expanded = await rect(page, '#appSidebar');
    const storedExpanded = await page.evaluate(() => localStorage.getItem('pos-sidebar'));
    check('1366: expand restores 264px', Math.abs(expanded.width - 264) < 1, JSON.stringify(expanded));
    check('1366: expand persists', storedExpanded === 'expanded', String(storedExpanded));

    // Nested page: indicator + breadcrumb follow the active group
    await page.goto(`${BASE}/products`);
    await settle(page);
    await page.waitForTimeout(200);
    const nested = await page.evaluate(() => {
        const link = [...document.querySelectorAll('.app-sidebar .nav-link')].find((a) => a.textContent.trim() === 'Products');
        const list = link.closest('.nav-list');
        const indicator = list.querySelector('.nav-indicator');
        return {
            current: link.getAttribute('aria-current'),
            breadcrumb: document.querySelector('.app-breadcrumb').textContent.replace(/\s+/g, ' ').trim(),
            opacity: indicator.style.opacity,
            transform: indicator.style.transform,
            offset: link.offsetTop,
            height: indicator.style.height,
        };
    });
    check('1366: nested page marks its nav link current', nested.current === 'page' && /Inventory|Products/.test(nested.breadcrumb), JSON.stringify(nested));
    check('1366: indicator moves to the inventory group', nested.opacity === '1' && nested.transform === `translateY(${nested.offset}px)` && nested.height === '40px', JSON.stringify(nested));

    await page.goto(`${BASE}/dashboard`);
    await settle(page);

    // Menus
    await page.click('.user-chip');
    await page.waitForTimeout(200);
    const userMenu = await page.evaluate(() => {
        const menu = document.querySelector('.user-menu');
        const r = menu.getBoundingClientRect();
        return {
            open: menu.classList.contains('show'),
            left: r.left,
            right: r.right,
            width: r.width,
            name: menu.querySelector('.user-menu-head strong')?.textContent.trim(),
            role: menu.querySelector('.user-menu-head div span')?.textContent.trim(),
            signout: !!menu.querySelector('form[action$="/logout"]'),
        };
    });
    check('1366: user menu shows the signed-in identity', userMenu.open && /Zaeed/.test(userMenu.name || '') && /Administrator/.test(userMenu.role || '') && userMenu.signout, JSON.stringify(userMenu));
    check('1366: user menu stays in viewport', userMenu.right <= 1366 && userMenu.left >= 0, JSON.stringify(userMenu));
    await page.screenshot({ path: `${OUT}/shell-user-menu-1366.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    await page.click('button[aria-label^="Notifications"]');
    await page.waitForTimeout(200);
    const notifMenu = await page.evaluate(() => {
        const menu = document.querySelector('.notif-menu');
        const r = menu.getBoundingClientRect();
        return { open: menu.classList.contains('show'), items: menu.querySelectorAll('.notif-item').length, right: r.right, left: r.left };
    });
    check('1366: notification menu shows 3 alerts', notifMenu.open && notifMenu.items === 3, JSON.stringify(notifMenu));
    check('1366: notification menu in viewport', notifMenu.right <= 1366 && notifMenu.left >= 0, JSON.stringify(notifMenu));
    await page.screenshot({ path: `${OUT}/shell-notif-1366.png` });
    await page.keyboard.press('Escape');

    // Theme toggle
    const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.click('.app-topbar [data-theme-toggle]');
    await page.waitForTimeout(260);
    const after = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        bs: document.documentElement.getAttribute('data-bs-theme'),
        stored: localStorage.getItem('pos-theme'),
        surface: getComputedStyle(document.querySelector('.app-topbar')).backgroundColor,
        muted: getComputedStyle(document.querySelector('.user-role')).color,
    }));
    check('1366: toggle switches to dark', before === 'light' && after.theme === 'dark' && after.bs === 'dark' && after.stored === 'dark', JSON.stringify(after));
    const darkMutedRatio = ratio(parse(after.muted), parse(after.surface));
    check('1366: dark muted text ≥ 4.5', darkMutedRatio >= 4.5, darkMutedRatio.toFixed(2));

    const navDark = await page.evaluate(() => {
        const nav = getComputedStyle(document.querySelector('.app-sidebar'));
        const link = getComputedStyle(document.querySelector('.app-sidebar .nav-link:not(.active)'));
        return { bg: nav.backgroundColor, fg: link.color };
    });
    const navDarkRatio = ratio(parse(navDark.fg), parse(navDark.bg));
    check('1366: dark sidebar contrast ≥ 4.5', navDarkRatio >= 4.5, navDarkRatio.toFixed(2));

    await page.screenshot({ path: `${OUT}/shell-dashboard-1366-dark.png`, fullPage: true });

    await context.close();
}

/* ==========================================================================
   1024 — drawer
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1024, height: 800 });
    await signIn(page);

    const state = await page.evaluate(() => {
        const el = document.querySelector('#appSidebar');
        const s = getComputedStyle(el);
        return { visibility: s.visibility, transform: s.transform, x: el.getBoundingClientRect().x };
    });
    check('1024: sidebar hidden off-canvas', state.visibility === 'hidden' && state.x < 0, JSON.stringify(state));

    const hamburger = await rect(page, '.app-topbar .d-xl-none');
    check('1024: hamburger visible', hamburger && hamburger.width > 0, JSON.stringify(hamburger));

    const session = await page.evaluate(() => {
        const chip = document.querySelector('.session-chip');
        return chip ? { display: getComputedStyle(chip).display, width: chip.getBoundingClientRect().width } : null;
    });
    check('1024: session chip visible for admin', session && session.display !== 'none' && session.width > 0, JSON.stringify(session));

    check('1024: no horizontal overflow', await noOverflow(page));

    await page.click('.app-topbar .d-xl-none');
    await page.waitForTimeout(420);
    const drawer = await page.evaluate(() => {
        const el = document.querySelector('#appSidebar');
        const r = el.getBoundingClientRect();
        return { shown: el.classList.contains('show'), visibility: getComputedStyle(el).visibility, x: r.x, width: r.width };
    });
    check('1024: drawer opens at 288px', drawer.shown && drawer.x === 0 && Math.abs(drawer.width - 288) < 1, JSON.stringify(drawer));

    await page.screenshot({ path: `${OUT}/shell-drawer-1024.png` });

    // Escape closes the drawer and returns focus to the trigger
    await page.keyboard.press('Escape');
    await page.waitForTimeout(420);
    const escaped = await page.evaluate(() => ({
        shown: document.querySelector('#appSidebar').classList.contains('show'),
        focused: document.activeElement?.className?.includes('d-xl-none') || false,
    }));
    check('1024: Escape closes drawer and restores focus', !escaped.shown && escaped.focused, JSON.stringify(escaped));
    await page.screenshot({ path: `${OUT}/shell-1024-closed.png` });

    await page.click('.app-topbar .d-xl-none');
    await page.waitForTimeout(420);
    await page.click('.app-sidebar .nav-link:has-text("POS")');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(250);
    const afterNav = await page.evaluate(() => ({
        path: location.pathname,
        shown: document.querySelector('#appSidebar').classList.contains('show'),
    }));
    check('1024: nav click routes and closes drawer', afterNav.path === '/pos' && !afterNav.shown, JSON.stringify(afterNav));

    // Dark drawer
    await page.evaluate(() => localStorage.setItem('pos-theme', 'dark'));
    await page.reload();
    await settle(page);
    await page.click('.app-topbar .d-xl-none');
    await page.waitForTimeout(420);
    const darkDrawer = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        aside: getComputedStyle(document.querySelector('#appSidebar')).backgroundColor,
        visible: getComputedStyle(document.querySelector('#appSidebar')).visibility,
    }));
    check('1024: dark drawer keeps navy chrome', darkDrawer.theme === 'dark' && darkDrawer.aside === 'rgb(7, 20, 42)' && darkDrawer.visible === 'visible', JSON.stringify(darkDrawer));
    await page.screenshot({ path: `${OUT}/shell-drawer-1024-dark.png` });

    await context.close();
}

/* ==========================================================================
   768 — tablet
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 768, height: 900 });
    await signIn(page);

    const layout = await page.evaluate(() => ({
        breadcrumb: getComputedStyle(document.querySelector('.app-breadcrumb')).display,
        session: getComputedStyle(document.querySelector('.session-chip')).display,
        kbd: getComputedStyle(document.querySelector('.search-kbd')).display,
        searchWidth: document.querySelector('.app-search').getBoundingClientRect().width,
        topbarHeight: document.querySelector('.app-topbar').getBoundingClientRect().height,
    }));
    check('768: breadcrumb and session chip hidden', layout.breadcrumb === 'none' && layout.session === 'none', JSON.stringify(layout));
    check('768: search takes the free width', layout.searchWidth >= 360, String(layout.searchWidth));
    check('768: topbar stays 64px', Math.abs(layout.topbarHeight - 64) < 1, String(layout.topbarHeight));
    check('768: no horizontal overflow', await noOverflow(page));

    await page.click('.app-topbar .d-xl-none');
    await page.waitForTimeout(420);
    await page.screenshot({ path: `${OUT}/shell-drawer-768.png` });

    const close = await rect(page, '.sidebar-close');
    check('768: drawer has visible close control', close && close.width > 0, JSON.stringify(close));
    await page.click('.sidebar-close');
    await page.waitForTimeout(350);
    const closed = await page.evaluate(() => !document.querySelector('#appSidebar').classList.contains('show'));
    check('768: close control dismisses drawer', closed);

    await context.close();
}

/* ==========================================================================
   390 — phone
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 390, height: 844 });
    await signIn(page);

    check('390: no horizontal overflow', await noOverflow(page));

    await page.screenshot({ path: `${OUT}/shell-mobile-390.png`, fullPage: true });

    await page.click('button[aria-label^="Notifications"]');
    await page.waitForTimeout(250);
    const menu = await page.evaluate(() => {
        const r = document.querySelector('.notif-menu').getBoundingClientRect();
        return { left: r.left, right: r.right, width: r.width };
    });
    check('390: notification sheet fits phone', menu.left >= 15 && menu.right <= 375 && menu.width <= 358, JSON.stringify(menu));
    await page.screenshot({ path: `${OUT}/shell-notif-390.png` });

    await context.close();
}

/* ==========================================================================
   Roles — real accounts, filtered nav, direct URL guard
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await signIn(page, 'cashier', 'password');

    const cashier = await page.evaluate(() => ({
        labels: [...document.querySelectorAll('.nav-label')].map((el) => el.textContent.trim()),
        roleChip: document.querySelector('.role-label')?.textContent.trim(),
        meta: document.querySelector('.user-role')?.textContent.trim(),
        searchAction: new URL(document.querySelector('[data-global-search]').action).pathname,
        notifHrefs: [...document.querySelectorAll('.notif-menu a[href]')].map((a) => new URL(a.href).pathname + new URL(a.href).search),
        notifFoot: Boolean(document.querySelector('.notif-foot')),
    }));
    check('roles: cashier loses inventory + admin menus', !cashier.labels.includes('Stock Movements') && !cashier.labels.includes('Users & Roles') && cashier.labels.includes('POS'), cashier.labels.join(', '));
    check('roles: cashier sidebar chip updates', cashier.roleChip === 'Cashier' && cashier.meta === 'Cashier', JSON.stringify(cashier));
    check('roles: cashier search targets a reachable page', cashier.searchAction === '/pos', cashier.searchAction);
    check('roles: cashier alerts avoid forbidden pages', cashier.notifHrefs.length === 3 && cashier.notifHrefs.every((href) => href.startsWith('/pos')) && !cashier.notifFoot, JSON.stringify(cashier.notifHrefs));
    await page.screenshot({ path: `${OUT}/shell-role-cashier.png`, fullPage: true });

    const guard = await page.goto(`${BASE}/stock-adjustments`);
    check('roles: cashier blocked from inventory URL (403)', guard.status() === 403, String(guard.status()));

    await page.goto(`${BASE}/dashboard`);
    await settle(page);
    await signOut(page);
    await signIn(page, 'inventory', 'password');
    const inventory = await page.$$eval('.nav-label', (els) => els.map((el) => el.textContent.trim()));
    check('roles: inventory staff sees stock, not POS/reports', inventory.includes('Stock Movements') && !inventory.includes('POS') && !inventory.includes('Reports'), inventory.join(', '));

    const inventoryChrome = await page.evaluate(() => Boolean(document.querySelector('.session-chip')));
    check('roles: inventory staff gets no session link', !inventoryChrome);

    const guard2 = await page.goto(`${BASE}/pos`);
    check('roles: inventory blocked from POS URL (403)', guard2.status() === 403, String(guard2.status()));

    await page.goto(`${BASE}/dashboard`);
    await settle(page);
    await signOut(page);
    await signIn(page, 'admin', 'password');
    const admin = await page.$$eval('.nav-label', (els) => els.map((el) => el.textContent.trim()));
    check('roles: administrator restored', admin.includes('Users & Roles') && admin.length === 22, String(admin.length));

    await context.close();
}

/* ==========================================================================
   Reduced motion
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366, reducedMotion: 'reduce' });
    await signIn(page);
    const motion = await page.evaluate(() => {
        const toMs = (value) => {
            if (!value) return 0;
            if (value.endsWith('ms')) return parseFloat(value);
            return parseFloat(value) * 1000;
        };
        return {
            page: toMs(getComputedStyle(document.querySelector('.page-enter')).animationDuration),
            indicator: toMs(getComputedStyle(document.querySelector('.nav-indicator')).transitionDuration),
        };
    });
    check('motion: reduced-motion collapses animations', motion.page <= 0.02 && motion.indicator <= 0.02, JSON.stringify(motion));
    await context.close();
}

await browser.close();

const failed = checks.filter((c) => !c.pass);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (consoleErrors.length) {
    console.log('\nConsole errors:');
    consoleErrors.forEach((error) => console.log(' - ' + error));
} else {
    console.log('No console errors.');
}

const unexpectedErrors = consoleErrors.filter((error) => !/status of 403 \(Forbidden\)/.test(error));

process.exit(failed.length || unexpectedErrors.length ? 1 : 0);
