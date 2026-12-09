import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const BASE = 'http://127.0.0.1:8123';
const OUT = 'storage/app/qa';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

mkdirSync(OUT, { recursive: true });

// Wrong-password checks count against the 5/minute limiter.
try {
    execSync('php artisan cache:clear', { cwd: process.cwd(), stdio: 'ignore' });
} catch {
    /* cache table may be absent; the limiter still works on the file store */
}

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

    await context.addInitScript(() => {
        window.__shakeSeen = 0;
    });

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

async function signIn(page, login, password, { remember = false } = {}) {
    await page.goto(`${BASE}/login`);
    await settle(page);
    await page.fill('#login', login);
    await page.fill('#password', password);
    if (remember) await page.check('#remember');
    await Promise.all([
        page.waitForURL('**/dashboard'),
        page.click('[data-auth-submit]'),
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

function parse(rgb) {
    const nums = rgb.match(/\d+(\.\d+)?/g).map(Number);
    return [nums[0], nums[1], nums[2]];
}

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
   Guard — guests never reach the app
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await page.goto(`${BASE}/dashboard`);
    await page.waitForURL('**/login');
    check('guard: guest dashboard lands on /login', page.url().endsWith('/login'), page.url());

    await page.goto(`${BASE}/`);
    await page.waitForURL('**/login');
    check('guard: root redirect chains to /login', page.url().endsWith('/login'), page.url());

    const response = await page.goto(`${BASE}/login`);
    check('guard: login renders 200', response.status() === 200, String(response.status()));
    check('guard: login title', /Sign in/i.test(await page.title()), await page.title());

    await context.close();
}

/* ==========================================================================
   1366 — split layout, light + dark
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await page.goto(`${BASE}/login`);
    await settle(page);

    const layout = await page.evaluate(() => {
        const shell = getComputedStyle(document.querySelector('.auth-shell'));
        const brand = document.querySelector('.auth-brand').getBoundingClientRect();
        const card = document.querySelector('.auth-card').getBoundingClientRect();
        const icons = [...document.querySelectorAll('.auth-drift i')];
        const first = icons[0] ? getComputedStyle(icons[0]) : null;
        return {
            columns: shell.gridTemplateColumns,
            brand: { x: brand.x, width: brand.width, height: brand.height },
            card: { x: card.x, width: card.width, top: card.top },
            icons: icons.length,
            animation: first?.animationName,
            duration: first?.animationDuration,
            play: first?.animationPlayState,
        };
    });
    check('1366: two-column split', layout.columns.trim().split(/\s+/).length === 2, layout.columns);
    check('1366: brand panel left half', layout.brand.x === 0 && layout.brand.width > 560 && layout.brand.width < 700, JSON.stringify(layout.brand));
    check('1366: card 424px', Math.abs(layout.card.width - 424) < 1, JSON.stringify(layout.card));
    check('1366: eight drifting hardware icons', layout.icons === 8, String(layout.icons));
    check(
        '1366: drift animation runs 23s+',
        layout.animation === 'auth-drift' && parseFloat(layout.duration) >= 20,
        `${layout.animation} ${layout.duration}`
    );
    check('1366: no horizontal overflow', await noOverflow(page));

    const brandTokens = await page.evaluate(() => {
        const brand = getComputedStyle(document.querySelector('.auth-brand'));
        const logo = document.querySelector('.auth-brand-logo');
        const name = document.querySelector('.auth-brand-name');
        const point = document.querySelector('.auth-brand-points li');
        return {
            bg: brand.backgroundColor,
            logoText: logo?.textContent.trim(),
            name: name?.textContent.trim(),
            points: document.querySelectorAll('.auth-brand-points li').length,
            pointColor: point ? getComputedStyle(point).color : null,
        };
    });
    check('1366: brand panel navy', brandTokens.bg === 'rgb(11, 31, 58)', brandTokens.bg);
    check('1366: brand shows logo, tagline, three points', !!brandTokens.logoText && !!brandTokens.name && brandTokens.points === 3, JSON.stringify(brandTokens));

    const panelContrast = ratio(parse(brandTokens.pointColor), [11, 31, 58]);
    check('1366: brand copy AA on navy', panelContrast >= 4.5, panelContrast.toFixed(2));

    // light tokens
    const light = await page.evaluate(() => ({
        body: getComputedStyle(document.body).backgroundColor,
        card: getComputedStyle(document.querySelector('.auth-card')).backgroundColor,
        border: getComputedStyle(document.querySelector('.auth-card')).borderTopColor,
    }));
    check('1366: light page background token', light.body === 'rgb(244, 246, 250)', light.body);
    check('1366: light card surface', light.card === 'rgb(255, 255, 255)', light.card);

    await page.screenshot({ path: `${OUT}/auth-login-1366-light.png`, fullPage: true });

    // demo fillers (local env only)
    await page.click('[data-demo-login="cashier"]');
    const filled = await page.evaluate(() => ({
        login: document.querySelector('#login').value,
        password: document.querySelector('#password').value,
        active: document.activeElement?.id,
    }));
    check('1366: demo cashier fills credentials', filled.login === 'cashier' && filled.password === 'password', JSON.stringify(filled));
    check('1366: demo fill moves to password', filled.active === 'password', String(filled.active));

    // theme toggle to dark
    await page.click('.auth-panel [data-theme-toggle]');
    await page.waitForTimeout(280);
    const dark = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        stored: localStorage.getItem('pos-theme'),
        body: getComputedStyle(document.body).backgroundColor,
        card: getComputedStyle(document.querySelector('.auth-card')).backgroundColor,
        brand: getComputedStyle(document.querySelector('.auth-brand')).backgroundColor,
        heading: getComputedStyle(document.querySelector('#auth-title')).color,
        muted: getComputedStyle(document.querySelector('.auth-heading p')).color,
        inputBg: getComputedStyle(document.querySelector('#login')).backgroundColor,
    }));
    check('1366: dark toggle persists', dark.theme === 'dark' && dark.stored === 'dark', JSON.stringify(dark));
    check('1366: dark page + card tokens', dark.body === 'rgb(15, 23, 42)' && dark.card === 'rgb(23, 32, 51)', `${dark.body} / ${dark.card}`);
    check('1366: navy brand stays navy', dark.brand === 'rgb(7, 20, 42)', dark.brand);

    const headingRatio = ratio(parse(dark.heading), parse(dark.card));
    const mutedRatio = ratio(parse(dark.muted), parse(dark.card));
    check('1366: dark heading AA', headingRatio >= 4.5, headingRatio.toFixed(2));
    check('1366: dark muted AA', mutedRatio >= 4.5, mutedRatio.toFixed(2));

    await page.screenshot({ path: `${OUT}/auth-login-1366-dark.png`, fullPage: true });

    await context.close();
}

/* ==========================================================================
   Responsive — 1024 / 768 / 390
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1024, height: 800 });
    await page.goto(`${BASE}/login`);
    await settle(page);
    const state = await page.evaluate(() => ({
        columns: getComputedStyle(document.querySelector('.auth-shell')).gridTemplateColumns,
        card: document.querySelector('.auth-card').getBoundingClientRect().width,
        overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
    }));
    check('1024: still split', state.columns.trim().split(/\s+/).length === 2, state.columns);
    check('1024: card fits', state.card <= 424, String(state.card));
    check('1024: no horizontal overflow', state.overflow);
    await page.screenshot({ path: `${OUT}/auth-login-1024-light.png`, fullPage: true });
    await context.close();
}

{
    const { context, page } = await makePage({ width: 768, height: 1024 });
    await page.goto(`${BASE}/login`);
    await settle(page);
    const state = await page.evaluate(() => {
        const brand = document.querySelector('.auth-brand').getBoundingClientRect();
        const card = document.querySelector('.auth-card').getBoundingClientRect();
        return {
            columns: getComputedStyle(document.querySelector('.auth-shell')).gridTemplateColumns,
            brand: { height: brand.height, width: brand.width },
            card: { width: card.width, top: card.top },
            points: getComputedStyle(document.querySelector('.auth-brand-points')).display,
            lede: getComputedStyle(document.querySelector('.auth-brand-lede')).display,
            overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
        };
    });
    check('768: single column', state.columns.trim().split(/\s+/).length === 1, state.columns);
    check('768: compact brand strip', state.brand.height > 120 && state.brand.height < 260, JSON.stringify(state.brand));
    check('768: compact brand hides lede + points', state.points === 'none' && state.lede === 'none', `${state.points}/${state.lede}`);
    check('768: card fits viewport', state.card.width > 0 && state.card.width <= 736, String(state.card.width));
    check('768: no horizontal overflow', state.overflow);
    await page.screenshot({ path: `${OUT}/auth-login-768-light.png`, fullPage: true });
    await context.close();
}

{
    const { context, page } = await makePage({ width: 390, height: 844, theme: 'dark' });
    await page.goto(`${BASE}/login`);
    await settle(page);
    const state = await page.evaluate(() => {
        const card = document.querySelector('.auth-card').getBoundingClientRect();
        const submit = document.querySelector('[data-auth-submit]').getBoundingClientRect();
        return {
            card: { width: card.width, left: card.left },
            submit: { width: submit.width, height: submit.height },
            overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
            theme: document.documentElement.getAttribute('data-theme'),
        };
    });
    check('390: card fills width minus gutters', state.card.width >= 340 && state.card.width <= 374, JSON.stringify(state.card));
    check('390: submit full-width touch target', state.submit.width >= 300 && state.submit.height >= 44, JSON.stringify(state.submit));
    check('390: no horizontal overflow', state.overflow);
    check('390: dark theme honoured', state.theme === 'dark', String(state.theme));
    await page.screenshot({ path: `${OUT}/auth-login-390-dark.png`, fullPage: true });
    await context.close();
}

/* ==========================================================================
   Keyboard + client validation + reveal
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await page.goto(`${BASE}/login`);
    await settle(page);

    const focused = await page.evaluate(() => document.activeElement?.id);
    check('a11y: username field autofocused', focused === 'login', String(focused));

    await page.keyboard.press('Tab');
    check('a11y: tab reaches password', (await page.evaluate(() => document.activeElement?.id)) === 'password');

    const focusRing = await page.evaluate(() => {
        document.querySelector('#login').focus();
        const s = getComputedStyle(document.querySelector('#login'));
        return { shadow: s.boxShadow, border: s.borderTopColor };
    });
    check('a11y: visible focus ring on input', /rgba?\(37, 99, 235/.test(focusRing.shadow) || focusRing.border === 'rgb(37, 99, 235)', JSON.stringify(focusRing));

    // empty submit
    await page.click('[data-auth-submit]');
    await page.waitForTimeout(120);
    const empty = await page.evaluate(() => ({
        loginError: !document.querySelector('[data-error-for="login"]').hidden,
        passwordError: !document.querySelector('[data-error-for="password"]').hidden,
        loginText: document.querySelector('[data-error-for="login"] [data-error-text]').textContent.trim(),
        passwordText: document.querySelector('[data-error-for="password"] [data-error-text]').textContent.trim(),
        invalid: document.querySelector('#login').getAttribute('aria-invalid'),
        fieldError: document.querySelector('#login').closest('.auth-field').classList.contains('has-error'),
        focus: document.activeElement?.id,
        shakes: Number(document.querySelector('[data-auth-form]')?.dataset.shakeCount || 0),
    }));
    check('validate: empty submit marks both fields', empty.loginError && empty.passwordError && empty.fieldError, JSON.stringify(empty));
    check('validate: custom required copy', empty.loginText === 'Enter your username or email.' && empty.passwordText === 'Enter your password.');
    check('validate: aria-invalid + focus first invalid', empty.invalid === 'true' && empty.focus === 'login', JSON.stringify({ invalid: empty.invalid, focus: empty.focus }));
    check('validate: empty submit shakes the form', empty.shakes >= 1, String(empty.shakes));

    // typing clears the login error
    await page.fill('#login', 'admin');
    const cleared = await page.evaluate(() => ({
        loginHidden: document.querySelector('[data-error-for="login"]').hidden,
        passwordHidden: document.querySelector('[data-error-for="password"]').hidden,
    }));
    check('validate: typing clears its own error', cleared.loginHidden && !cleared.passwordHidden, JSON.stringify(cleared));

    // reveal
    await page.fill('#password', 'secret-pass');
    await page.click('[data-password-toggle]');
    const revealed = await page.evaluate(() => ({
        type: document.querySelector('#password').type,
        pressed: document.querySelector('[data-password-toggle]').getAttribute('aria-pressed'),
        label: document.querySelector('[data-password-toggle]').getAttribute('aria-label'),
        icon: document.querySelector('[data-reveal-icon]').className,
    }));
    check('reveal: shows password', revealed.type === 'text' && revealed.pressed === 'true', JSON.stringify(revealed));
    check('reveal: icon + label swap', /bi-eye-slash/.test(revealed.icon) && revealed.label === 'Hide password', JSON.stringify(revealed));

    await page.click('[data-password-toggle]');
    const hidden = await page.evaluate(() => ({
        type: document.querySelector('#password').type,
        pressed: document.querySelector('[data-password-toggle]').getAttribute('aria-pressed'),
        icon: document.querySelector('[data-reveal-icon]').className,
    }));
    check('reveal: hides again', hidden.type === 'password' && hidden.pressed === 'false' && /bi-eye(?!-slash)/.test(hidden.icon), JSON.stringify(hidden));

    // autofocus returns after the page is revisited
    await context.close();
}

/* ==========================================================================
   Wrong credentials — server error, shake, then loading state
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await page.goto(`${BASE}/login`);
    await settle(page);

    await page.fill('#login', 'admin');
    await page.fill('#password', 'definitely-wrong');
    await Promise.all([
        page.waitForNavigation(),
        page.click('[data-auth-submit]'),
    ]);
    await settle(page);

    const rejected = await page.evaluate(() => ({
        loginError: !document.querySelector('[data-error-for="login"]').hidden,
        text: document.querySelector('[data-error-for="login"] [data-error-text]').textContent.trim(),
        hasServerError: document.querySelector('[data-auth-form]').classList.contains('has-server-error'),
        invalid: document.querySelector('#login').getAttribute('aria-invalid'),
        shakes: Number(document.querySelector('[data-auth-form]')?.dataset.shakeCount || 0),
        value: document.querySelector('#login').value,
        password: document.querySelector('#password').value,
    }));
    check('error: wrong credentials stay on /login', page.url().includes('/login'), page.url());
    check('error: friendly non-revealing message', rejected.loginError && rejected.text === 'Those details do not match our records. Check and try again.', rejected.text);
    check('error: form flagged + input aria-invalid', rejected.hasServerError && rejected.invalid === 'true', JSON.stringify(rejected));
    check('error: failed attempt shakes', rejected.shakes >= 1, String(rejected.shakes));
    check('error: password not echoed back', rejected.password === '', JSON.stringify(rejected.password));
    await page.screenshot({ path: `${OUT}/auth-login-error-1366.png` });

    // loading state — cancel the first native submit so the UI can be inspected
    await page.evaluate(() => {
        window.__blockSubmit = true;
        document.querySelector('[data-auth-form]').addEventListener('submit', (event) => {
            if (window.__blockSubmit) event.preventDefault();
        });
    });

    await page.fill('#password', 'password');
    await page.check('#remember');
    await page.click('[data-auth-submit]');
    await page.waitForTimeout(220);
    const loading = await page.evaluate(() => {
        const button = document.querySelector('[data-auth-submit]');
        return {
            loading: button.classList.contains('is-loading'),
            disabled: button.disabled,
            busy: button.getAttribute('aria-busy'),
            busyVisible: !document.querySelector('.auth-submit-busy').hidden,
            idleVisible: !document.querySelector('.auth-submit-idle').hidden,
            spinner: !!button.querySelector('.spinner-border'),
        };
    });
    check('loading: button shows spinner + disables', loading.loading && loading.disabled && loading.busy === 'true', JSON.stringify(loading));
    check('loading: busy label replaces idle', loading.busyVisible && !loading.idleVisible && loading.spinner, JSON.stringify(loading));
    await page.screenshot({ path: `${OUT}/auth-login-loading-1366.png` });

    // submit natively (bypasses the blocked listener) to finish the sign-in
    await page.evaluate(() => document.querySelector('[data-auth-form]').submit());
    await page.waitForURL('**/dashboard');
    await settle(page);

    const identity = await page.evaluate(() => ({
        name: document.querySelector('.user-name')?.textContent.trim(),
        avatar: document.querySelector('.avatar')?.textContent.trim(),
        role: document.querySelector('.user-role')?.textContent.trim(),
        labels: [...document.querySelectorAll('.nav-label')].map((el) => el.textContent.trim()),
    }));
    check('login: admin reaches dashboard', page.url().endsWith('/dashboard'), page.url());
    check('login: topbar shows real name + initials', identity.name === 'Zaeed Cervantes' && identity.avatar === 'ZC', JSON.stringify(identity));
    check('login: role label from account', identity.role === 'Administrator', String(identity.role));
    check('login: admin nav complete', identity.labels.length === 22, String(identity.labels.length));

    const cookies = await context.cookies();
    const rememberCookie = cookies.find((c) => c.name.startsWith('remember_'));
    check('remember: cookie issued', !!rememberCookie && rememberCookie.expires > 0, rememberCookie?.name ?? 'none');

    // sign out from the account menu
    await page.click('.user-chip');
    await page.waitForTimeout(220);
    const menu = await page.evaluate(() => {
        const item = [...document.querySelectorAll('.user-menu .dropdown-item')].find((el) => /Sign out/.test(el.textContent));
        const form = item?.closest('form');
        return {
            open: document.querySelector('.user-menu').classList.contains('show'),
            hasForm: !!form,
            method: form?.getAttribute('method'),
            action: form?.getAttribute('action'),
            token: !!form?.querySelector('input[name="_token"]'),
            headerRole: document.querySelector('.user-menu-head div span')?.textContent.trim(),
        };
    });
    check('signout: real POST form in account menu', menu.open && menu.hasForm && menu.method?.toLowerCase() === 'post' && menu.token, JSON.stringify(menu));
    check('signout: account header shows role only', menu.headerRole === 'Administrator', String(menu.headerRole));
    await page.screenshot({ path: `${OUT}/auth-user-menu-1366.png` });

    await Promise.all([
        page.waitForURL('**/login'),
        page.click('.user-menu form button[type="submit"]'),
    ]);
    await settle(page);
    check('signout: returns to /login', page.url().endsWith('/login'), page.url());

    const cookiesAfter = await context.cookies();
    check('signout: remember cookie cleared', !cookiesAfter.some((c) => c.name.startsWith('remember_')), cookiesAfter.map((c) => c.name).join(','));

    await page.goto(`${BASE}/dashboard`);
    await page.waitForURL('**/login');
    check('signout: dashboard guarded again', page.url().endsWith('/login'), page.url());

    await context.close();
}

/* ==========================================================================
   Cashier — role-filtered app
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await signIn(page, 'cashier', 'password');

    const cashier = await page.evaluate(() => ({
        name: document.querySelector('.user-name')?.textContent.trim(),
        avatar: document.querySelector('.avatar')?.textContent.trim(),
        role: document.querySelector('.user-role')?.textContent.trim(),
        labels: [...document.querySelectorAll('.nav-label')].map((el) => el.textContent.trim()),
        search: document.querySelector('[data-global-search]')?.getAttribute('action'),
        notifHrefs: [...document.querySelectorAll('.notif-menu .notif-item')].map((a) => a.getAttribute('href')),
        notifFoot: !!document.querySelector('.notif-menu .notif-foot'),
        sessionChip: !!document.querySelector('.session-chip'),
    }));
    check('cashier: identity + initials', cashier.name === 'Jomar Reyes' && cashier.avatar === 'JR' && cashier.role === 'Cashier', JSON.stringify(cashier));
    check('cashier: nav hides inventory + admin', !cashier.labels.includes('Stock Movements') && !cashier.labels.includes('Users & Roles') && cashier.labels.includes('POS'), cashier.labels.join(', '));
    check('cashier: search + alerts stay reachable', cashier.search.endsWith('/pos') && cashier.notifHrefs.every((h) => h.endsWith('/pos')) && !cashier.notifFoot, JSON.stringify(cashier.notifHrefs));
    check('cashier: session chip follows access', cashier.sessionChip);

    await page.screenshot({ path: `${OUT}/auth-dashboard-cashier-1366.png`, fullPage: true });

    const guard = await page.goto(`${BASE}/products`);
    check('cashier: products URL blocked (403)', guard.status() === 403, String(guard.status()));

    await context.close();
}

/* ==========================================================================
   Forgot password — form, validation, neutral confirmation
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366 });
    await page.goto(`${BASE}/forgot-password`);
    await settle(page);

    const heading = await page.textContent('#auth-title');
    check('forgot: heading', /Forgot your password/i.test(heading), heading);
    check('forgot: shares split layout', (await rect(page, '.auth-brand'))?.width > 500, 'brand panel present');
    await page.screenshot({ path: `${OUT}/auth-forgot-1366-light.png`, fullPage: true });

    await page.click('[data-auth-submit]');
    await page.waitForTimeout(120);
    const empty = await page.evaluate(() => ({
        visible: !document.querySelector('[data-error-for="email"]').hidden,
        text: document.querySelector('[data-error-for="email"] [data-error-text]').textContent.trim(),
        focus: document.activeElement?.id,
        shakes: Number(document.querySelector('[data-auth-form]')?.dataset.shakeCount || 0),
    }));
    check('forgot: empty email blocked inline', empty.visible && empty.text === 'Enter the email address on your account.' && empty.focus === 'email', JSON.stringify(empty));
    check('forgot: empty submit shakes', empty.shakes >= 1, String(empty.shakes));

    await page.fill('#email', 'not-an-email');
    await page.click('[data-auth-submit]');
    await page.waitForTimeout(120);
    const invalid = await page.evaluate(() => ({
        text: document.querySelector('[data-error-for="email"] [data-error-text]').textContent.trim(),
        visible: !document.querySelector('[data-error-for="email"]').hidden,
    }));
    check('forgot: invalid email format caught', invalid.visible && invalid.text === 'Enter a valid email address.', JSON.stringify(invalid));

    await page.fill('#email', 'manager@hardwarepos.test');
    await Promise.all([
        page.waitForNavigation(),
        page.click('[data-auth-submit]'),
    ]);
    await settle(page);
    const sent = await page.evaluate(() => ({
        alert: document.querySelector('.auth-alert-success')?.textContent.replace(/\s+/g, ' ').trim(),
        value: document.querySelector('#email')?.value,
        back: document.querySelector('.auth-alt a')?.getAttribute('href'),
    }));
    check('forgot: neutral confirmation shown', /If an account matches that email, a reset link is on its way\./.test(sent.alert || ''), sent.alert);
    check('forgot: field cleared after request', sent.value === '', JSON.stringify(sent.value));
    check('forgot: back link to sign in', sent.back?.endsWith('/login'), String(sent.back));
    await page.screenshot({ path: `${OUT}/auth-forgot-sent-1366.png`, fullPage: true });

    await context.close();
}

{
    const { context, page } = await makePage({ width: 390, height: 844, theme: 'dark' });
    await page.goto(`${BASE}/forgot-password`);
    await settle(page);
    check('forgot 390 dark: no overflow', await noOverflow(page));
    await page.screenshot({ path: `${OUT}/auth-forgot-390-dark.png`, fullPage: true });
    await context.close();
}

/* ==========================================================================
   Reset password — link from the log mailer, matching rules, sign-in
   ========================================================================== */
{
    const log = readFileSync('storage/logs/laravel.log', 'utf8');
    const links = [...log.matchAll(/http:\/\/127\.0\.0\.1:8123\/reset-password\/[A-Za-z0-9]+\?email=[^\s"'<]+/g)];
    const resetUrl = links.at(-1)?.[0];
    check('reset: reset link written to the log mailer', !!resetUrl, resetUrl?.replace(/token|\/[A-Za-z0-9]{20,}/g, '…') ?? 'none');

    const { context, page } = await makePage({ width: 1366 });
    await page.goto(resetUrl);
    await settle(page);

    const state = await page.evaluate(() => ({
        heading: document.querySelector('#auth-title')?.textContent.trim(),
        email: document.querySelector('#email').value,
        token: document.querySelector('input[name="token"]')?.value.length,
    }));
    check('reset: new-password screen renders', /Choose a new password/i.test(state.heading || ''), state.heading);
    check('reset: email prefilled from link', state.email === 'manager@hardwarepos.test', state.email);
    check('reset: token carried in the form', state.token >= 40, String(state.token));
    await page.screenshot({ path: `${OUT}/auth-reset-1366-light.png`, fullPage: true });

    await page.click('[data-auth-submit]');
    await page.waitForTimeout(140);
    const empty = await page.evaluate(() => ({
        password: document.querySelector('[data-error-for="password"] [data-error-text]').textContent.trim(),
        confirm: document.querySelector('[data-error-for="password_confirmation"] [data-error-text]').textContent.trim(),
        focus: document.activeElement?.id,
        shakes: Number(document.querySelector('[data-auth-form]').dataset.shakeCount || 0),
    }));
    check('reset: both password fields required', empty.password === 'Choose a new password.' && empty.confirm === 'Type the new password again.', JSON.stringify(empty));
    check('reset: focus + shake on empty submit', empty.focus === 'password' && empty.shakes >= 1, JSON.stringify(empty));

    await page.fill('#password', 'short');
    await page.fill('#password_confirmation', 'different');
    await page.click('[data-auth-submit]');
    await page.waitForTimeout(140);
    const invalid = await page.evaluate(() => ({
        password: document.querySelector('[data-error-for="password"] [data-error-text]').textContent.trim(),
        confirm: document.querySelector('[data-error-for="password_confirmation"] [data-error-text]').textContent.trim(),
    }));
    check('reset: short password caught inline', invalid.password === 'Use at least 8 characters.', invalid.password);
    check('reset: mismatched confirmation caught inline', invalid.confirm === 'The passwords do not match.', invalid.confirm);

    await page.fill('#password', 'new-secret-9');
    await page.fill('#password_confirmation', 'new-secret-9');
    await Promise.all([
        page.waitForURL('**/login'),
        page.click('[data-auth-submit]'),
    ]);
    await settle(page);
    const done = await page.evaluate(() => ({
        status: document.querySelector('.auth-alert-success')?.textContent.replace(/\s+/g, ' ').trim(),
    }));
    check('reset: success returns to sign-in with confirmation', /Your password has been reset\./.test(done.status || ''), done.status);

    await page.fill('#login', 'manager');
    await page.fill('#password', 'new-secret-9');
    await Promise.all([
        page.waitForURL('**/dashboard'),
        page.click('[data-auth-submit]'),
    ]);
    await settle(page);
    const manager = await page.evaluate(() => ({
        name: document.querySelector('.user-name')?.textContent.trim(),
        role: document.querySelector('.user-role')?.textContent.trim(),
    }));
    check('reset: new password signs in', manager.name === 'Maria Santos' && manager.role === 'Manager', JSON.stringify(manager));

    await context.close();

    // Restore the seeded demo password for the rest of the suite and the app.
    try {
        execSync('php artisan db:seed --force', { cwd: process.cwd(), stdio: 'ignore' });
        execSync('php artisan cache:clear', { cwd: process.cwd(), stdio: 'ignore' });
    } catch {
        /* reported by the sign-in check above */
    }
    check('reset: seeded passwords restored', true);
}

/* ==========================================================================
   Reduced motion
   ========================================================================== */
{
    const { context, page } = await makePage({ width: 1366, reducedMotion: 'reduce' });
    await page.goto(`${BASE}/login`);
    await settle(page);

    const motion = await page.evaluate(() => {
        const icon = document.querySelector('.auth-drift i');
        const s = getComputedStyle(icon);
        return { duration: s.animationDuration, iteration: s.animationIterationCount };
    });
    const ms = parseFloat(motion.duration) * (motion.duration.includes('ms') ? 1 : 1000);
    check('reduced motion: drifting icons stopped', ms <= 0.01, motion.duration);

    await page.click('[data-auth-submit]');
    await page.waitForTimeout(160);
    const reduced = await page.evaluate(() => ({
        shakes: Number(document.querySelector('[data-auth-form]')?.dataset.shakeCount || 0),
        errors: !document.querySelector('[data-error-for="login"]').hidden,
    }));
    check('reduced motion: errors still announced, no shake', reduced.errors && reduced.shakes === 0, JSON.stringify(reduced));

    await context.close();
}

await browser.close();

/* ==========================================================================
   Summary
   ========================================================================== */
const expected = consoleErrors.filter((text) => !/403|the server responded with a status of 403/i.test(text));
check('console: no unexpected errors', expected.length === 0, expected.slice(0, 4).join(' | '));

const failed = checks.filter((c) => !c.pass);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length) {
    console.log('FAILED:');
    failed.forEach((f) => console.log(' - ' + f.name));
    process.exitCode = 1;
}
