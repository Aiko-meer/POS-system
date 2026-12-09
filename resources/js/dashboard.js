/* ==========================================================================
   dashboard.js — Prompt 4
   Skeleton-first dashboard: fetch the read model, animate KPIs, draw the
   Chart.js trend with theme-aware tokens, and fill the tables and panels.
   ========================================================================== */

import Chart from 'chart.js/auto';
import { currentTheme } from './theme';

const RANGE_CAPTIONS = {
    daily: 'Last 14 days',
    weekly: 'Last 12 weeks',
    monthly: 'Last 12 months',
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Formatting
   -------------------------------------------------------------------------- */
function token(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function formatMoney(value, decimals = 2) {
    return '₱' + Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

function formatCount(value) {
    return Number(value).toLocaleString('en-PH');
}

function formatQuantity(value) {
    return Number(Number(value).toFixed(2)).toLocaleString('en-PH');
}

function formatValue(value, format) {
    return format === 'currency' ? formatMoney(value) : formatCount(value);
}

function compactMoney(value) {
    if (value >= 1000000) {
        return '₱' + (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }

    if (value >= 1000) {
        return '₱' + (value / 1000).toFixed(value >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
    }

    return '₱' + Math.round(value);
}

function withAlpha(color, alpha) {
    const value = color.trim();

    if (value.startsWith('#')) {
        let hex = value.slice(1);

        if (hex.length === 3) {
            hex = hex.split('').map((char) => char + char).join('');
        }

        const int = parseInt(hex, 16);

        if (Number.isFinite(int)) {
            return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
        }
    }

    return `rgba(37, 99, 235, ${alpha})`;
}

function element(tag, className, text) {
    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

/* --------------------------------------------------------------------------
   KPI count-up
   -------------------------------------------------------------------------- */
function animateValue(target, value, format) {
    target.dataset.value = String(value);

    if (reducedMotion() || !Number.isFinite(Number(value))) {
        target.textContent = formatValue(value, format);
        return;
    }

    const duration = 700;
    const started = performance.now();
    const from = 0;

    target.textContent = formatValue(from, format);

    const step = (now) => {
        const progress = Math.min((now - started) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + (Number(value) - from) * eased;
        const snapshot = progress >= 1 ? value : format === 'number' ? Math.round(current) : Math.round(current * 100) / 100;

        target.textContent = formatValue(snapshot, format);

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };

    window.requestAnimationFrame(step);
}

function fillKpi(panel, kpi) {
    const valueEl = panel.querySelector(`[data-kpi="${kpi.key}"]`);
    const hintEl = panel.querySelector(`[data-kpi-hint="${kpi.key}"]`);

    if (valueEl) {
        animateValue(valueEl, kpi.value, kpi.format);
    }

    if (!hintEl) {
        return;
    }

    hintEl.replaceChildren();
    hintEl.className = 'kpi-hint';

    if (kpi.trend === 'up' || kpi.trend === 'down') {
        hintEl.classList.add(`is-${kpi.trend}`);

        const icon = element('i', 'bi kpi-trend-icon');
        icon.setAttribute('aria-hidden', 'true');
        icon.classList.add(kpi.trend === 'up' ? 'bi-arrow-up-right' : 'bi-arrow-down-right');
        hintEl.append(icon);
    }

    hintEl.dataset.trend = kpi.trend;
    hintEl.append(document.createTextNode(kpi.hint));
}

/* --------------------------------------------------------------------------
   Chart
   -------------------------------------------------------------------------- */
function chartTokens() {
    return {
        line: token('--primary'),
        grid: token('--border'),
        tick: token('--text-muted'),
        surface: token('--surface'),
        tooltipBg: token('--nav-bg-deep'),
        tooltipText: token('--nav-text'),
    };
}

function areaFill(chart) {
    const { ctx, chartArea } = chart;

    if (!chartArea) {
        return withAlpha(token('--primary'), 0.15);
    }

    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, withAlpha(token('--primary'), 0.28));
    gradient.addColorStop(1, withAlpha(token('--primary'), 0));

    return gradient;
}

function styleChart(chart, canvas) {
    const colors = chartTokens();
    const dataset = chart.data.datasets[0];

    dataset.borderColor = colors.line;
    dataset.pointBorderColor = colors.line;
    dataset.pointBackgroundColor = colors.surface;

    chart.options.scales.x.ticks.color = colors.tick;
    chart.options.scales.y.ticks.color = colors.tick;
    chart.options.scales.y.grid.color = colors.grid;

    Object.assign(chart.options.plugins.tooltip, {
        backgroundColor: colors.tooltipBg,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        borderColor: colors.grid,
    });

    chart.$tokens = colors;
    canvas.dataset.chartTheme = currentTheme();
}

function buildChart(canvas, series) {
    const colors = chartTokens();

    const chart = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: series.labels,
            datasets: [
                {
                    label: 'Sales',
                    data: series.values,
                    borderWidth: 2,
                    tension: 0.35,
                    fill: true,
                    backgroundColor: (context) => areaFill(context.chart),
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    pointHoverBorderWidth: 2,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: reducedMotion() ? false : { duration: 700, easing: 'easeOutQuart' },
            interaction: { intersect: false, mode: 'index' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    displayColors: false,
                    padding: 10,
                    cornerRadius: 8,
                    borderWidth: 1,
                    callbacks: {
                        label: (context) => formatMoney(context.parsed.y),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: {
                        color: colors.tick,
                        font: { size: 11 },
                        maxRotation: 0,
                        autoSkipPadding: 14,
                    },
                },
                y: {
                    beginAtZero: true,
                    grid: { color: colors.grid },
                    border: { display: false },
                    ticks: {
                        color: colors.tick,
                        font: { size: 11 },
                        maxTicksLimit: 5,
                        callback: (value) => compactMoney(value),
                    },
                },
            },
        },
    });

    styleChart(chart, canvas);
    canvas.__chart = chart;

    return chart;
}

/* --------------------------------------------------------------------------
   Panels
   -------------------------------------------------------------------------- */
function renderStock(root, stock) {
    Object.entries(stock.counts).forEach(([key, value]) => {
        const tile = root.querySelector(`[data-stock="${key}"]`);

        if (tile) {
            tile.textContent = formatCount(value);
            tile.dataset.value = String(value);
        }
    });

    const foot = root.querySelector('[data-stock-foot]');

    if (foot) {
        foot.textContent = `${formatCount(stock.counts.available)} products healthy · ${formatCount(Math.round(stock.units))} units on hand · ${formatMoney(stock.value)} at cost`;
    }
}

function renderTop(root, list) {
    const container = root.querySelector('[data-top-list]');
    const empty = root.querySelector('[data-empty="top"]');

    if (!container) {
        return;
    }

    if (!list.length) {
        container.hidden = true;

        if (empty) empty.hidden = false;

        return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((item, index) => {
        const row = element('li', 'top-row');
        const rank = element('span', 'top-rank', String(index + 1).padStart(2, '0'));
        const body = element('div', 'top-body');
        const meta = element('div', 'top-meta');
        const name = element('span', 'top-name', item.name);
        const sold = element('span', 'top-sold', `${formatCount(item.sold)} ${item.unit}`);
        const meter = element('div', 'meter');
        const bar = document.createElement('span');
        const revenue = element('span', 'top-revenue', `${formatMoney(item.revenue)} · ${item.share}% of best seller`);

        name.title = item.sku;
        bar.style.width = `${item.share}%`;
        bar.style.animationDelay = `${index * 45}ms`;
        meter.append(bar);
        meta.append(name, sold);
        body.append(meta, meter, revenue);
        row.append(rank, body);
        fragment.append(row);
    });

    container.replaceChildren(fragment);
    container.hidden = false;

    if (empty) empty.hidden = true;
}

function renderTransactions(root, list, isCashier) {
    const table = root.querySelector('[data-tx-table]');
    const body = root.querySelector('[data-tx-body]');
    const empty = root.querySelector('[data-empty="transactions"]');

    if (!body) {
        return;
    }

    if (!list.length) {
        body.replaceChildren();

        if (table) table.hidden = true;
        if (empty) empty.hidden = false;

        return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((tx) => {
        const row = document.createElement('tr');
        const receipt = element('td', 'receipt-no');
        receipt.append(element('span', 'tx-receipt', tx.receipt), element('span', 'tx-sub', tx.time));

        row.append(receipt);

        if (!isCashier) {
            row.append(element('td', '', tx.cashier));
        }

        row.append(element('td', 'text-end tx-items num', formatCount(tx.items)));

        const total = element('td', 'text-end');
        total.append(element('span', 'tx-total num', formatMoney(tx.total)), element('span', 'tx-sub', tx.method));
        row.append(total);

        const status = element('td');
        const badge = element('span', 'badge-status badge-completed');
        const icon = element('i', 'bi bi-check2-circle');
        icon.setAttribute('aria-hidden', 'true');
        badge.append(icon, document.createTextNode(' Completed'));
        status.append(badge);
        row.append(status);
        fragment.append(row);
    });

    body.replaceChildren(fragment);

    if (table) table.hidden = false;
    if (empty) empty.hidden = true;
}

function renderCashiers(root, list) {
    const grid = root.querySelector('[data-activity-grid]');
    const empty = root.querySelector('[data-empty="cashiers"]');

    if (!grid) {
        return;
    }

    if (!list.length) {
        grid.replaceChildren();
        grid.hidden = true;

        if (empty) empty.hidden = false;

        return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((person) => {
        const card = element('div', 'activity-card');
        const head = element('div', 'activity-person');
        const avatar = element('span', 'avatar', person.initials);
        avatar.setAttribute('aria-hidden', 'true');
        const identity = document.createElement('div');
        identity.append(
            element('span', 'activity-name', person.name),
            element('span', 'activity-role', person.role),
        );
        head.append(avatar, identity, element('span', 'activity-last', person.last));

        const stats = element('ul', 'activity-stats');

        [
            ['Sales', formatMoney(person.sales)],
            ['Tickets', formatCount(person.transactions)],
            ['Avg', formatMoney(person.average)],
        ].forEach(([label, value]) => {
            const item = document.createElement('li');
            item.append(element('span', 'stat-label', label), element('span', 'stat-value num', value));
            stats.append(item);
        });

        card.append(head, stats);
        fragment.append(card);
    });

    grid.replaceChildren(fragment);
    grid.hidden = false;

    if (empty) empty.hidden = true;
}

function renderReorder(root, list) {
    const container = root.querySelector('[data-reorder-list]');
    const empty = root.querySelector('[data-empty="reorder"]');

    if (!container) {
        return;
    }

    if (!list.length) {
        container.replaceChildren();
        container.hidden = true;

        if (empty) empty.hidden = false;

        return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((item) => {
        const row = element('li', 'reorder-row');
        const main = element('div', 'reorder-main');
        main.append(
            element('span', 'reorder-name', item.name),
            element('span', 'reorder-meta', `${item.sku} · ${formatQuantity(item.stock)} ${item.unit} on hand · min ${formatQuantity(item.min)}`),
        );

        const badge = element('span', `badge-status ${item.status === 'out' ? 'badge-outofstock' : 'badge-lowstock'}`);
        const icon = element('i', `bi ${item.status === 'out' ? 'bi-slash-circle' : 'bi-exclamation-triangle'}`);
        icon.setAttribute('aria-hidden', 'true');
        badge.append(icon, document.createTextNode(item.status === 'out' ? ' Out' : ' Low'));

        const suggest = element('span', 'reorder-suggest');
        suggest.append(document.createTextNode('Order '), element('strong', '', `${formatQuantity(item.reorder)} ${item.unit}`));

        row.append(main, badge, suggest);
        fragment.append(row);
    });

    container.replaceChildren(fragment);
    container.hidden = false;

    if (empty) empty.hidden = true;
}

function renderShift(root, shift) {
    const body = root.querySelector('[data-shift]');

    if (!body || !shift) {
        return;
    }

    const initials = root.querySelector('[data-shift-initials]');
    const name = root.querySelector('[data-shift-name]');
    const opened = root.querySelector('[data-shift-opened]');
    const window = root.querySelector('[data-shift-window]');
    const sales = root.querySelector('[data-shift-sales]');
    const tickets = root.querySelector('[data-shift-tickets]');
    const average = root.querySelector('[data-shift-average]');

    if (initials) initials.textContent = shift.initials;
    if (name) name.textContent = shift.name;
    if (opened) opened.textContent = `Opened ${shift.opened}`;
    if (window) window.textContent = `Today · since ${shift.opened}`;
    if (sales) sales.textContent = formatMoney(shift.sales);
    if (tickets) tickets.textContent = formatCount(shift.transactions);
    if (average) average.textContent = formatMoney(shift.average);
}

/* --------------------------------------------------------------------------
   Dashboard bootstrap
   -------------------------------------------------------------------------- */
export function initDashboard() {
    const root = document.querySelector('[data-dashboard]');

    if (!root) {
        return;
    }

    const endpoint = root.dataset.endpoint;

    if (!endpoint) {
        return;
    }

    const isCashier = root.dataset.role === 'cashier';
    const kpiSection = root.querySelector('[data-kpis]');
    const canvas = root.querySelector('[data-trend-chart]');
    const caption = root.querySelector('[data-trend-caption]');
    const summary = root.querySelector('[data-chart-summary]');
    const chartBox = root.querySelector('[data-chart-box]');
    const trendEmpty = root.querySelector('[data-empty="trend"]');
    const rangeButtons = root.querySelectorAll('[data-trend-range]');

    let chart = null;
    let state = null;

    function setSummary(series, range) {
        if (!summary) {
            return;
        }

        const best = Math.max(...series.values);
        const bestIndex = series.values.indexOf(best);

        summary.textContent = `Sales trend, ${RANGE_CAPTIONS[range].toLowerCase()}. Total ${formatMoney(series.total)}.` +
            (best > 0 ? ` Highest ${formatMoney(best)} on ${series.labels[bestIndex]}.` : '');
    }

    function setRange(range) {
        if (!state?.trend || !chart) {
            return;
        }

        const series = state.trend.ranges[range];

        if (!series) {
            return;
        }

        chart.data.labels = series.labels;
        chart.data.datasets[0].data = series.values;
        chart.update();

        rangeButtons.forEach((button) => {
            const active = button.dataset.trendRange === range;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });

        if (caption) caption.textContent = RANGE_CAPTIONS[range];
        canvas.dataset.range = range;
        canvas.setAttribute('aria-label', `Sales trend chart, ${RANGE_CAPTIONS[range].toLowerCase()}`);
        setSummary(series, range);
    }

    rangeButtons.forEach((button) => {
        button.addEventListener('click', () => setRange(button.dataset.trendRange));
    });

    window.addEventListener('pos:themechange', () => {
        if (!chart) {
            return;
        }

        styleChart(chart, canvas);
        chart.update('none');
    });

    function render(data) {
        state = data;

        (data.kpis ?? []).forEach((kpi) => fillKpi(root, kpi));

        renderStock(root, data.stock);
        renderTop(root, data.top ?? []);
        renderTransactions(root, data.transactions ?? [], isCashier);
        renderCashiers(root, data.cashiers ?? []);
        renderReorder(root, data.reorder ?? []);

        if (data.shift) {
            renderShift(root, data.shift);
        }

        if (data.trend) {
            const range = data.trend.default ?? 'daily';
            const series = data.trend.ranges[range];

            if (series && Math.max(...series.values) > 0) {
                if (!chart) {
                    canvas.hidden = false;
                    root.querySelector('[data-chart-skeleton]')?.remove();
                    chart = buildChart(canvas, series);
                } else {
                    chart.data.labels = series.labels;
                    chart.data.datasets[0].data = series.values;
                    chart.update();
                }

                if (caption) caption.textContent = RANGE_CAPTIONS[range];
                canvas.dataset.range = range;
                canvas.setAttribute('aria-label', `Sales trend chart, ${RANGE_CAPTIONS[range].toLowerCase()}`);
                setSummary(series, range);

                if (trendEmpty) trendEmpty.hidden = true;
            } else if (chartBox) {
                chartBox.hidden = true;

                if (caption) caption.textContent = 'No sales recorded';
                if (trendEmpty) trendEmpty.hidden = false;
            }
        }

        if (kpiSection) kpiSection.setAttribute('aria-busy', 'false');

        root.dataset.loaded = 'true';
    }

    function fail() {
        if (kpiSection) kpiSection.setAttribute('aria-busy', 'false');

        root.querySelectorAll('[data-kpi]').forEach((el) => {
            el.textContent = '—';
        });

        root.querySelectorAll('[data-kpi-hint]').forEach((el) => {
            el.textContent = 'Unable to load';
        });

        const banner = element('div', 'dash-noscript');
        banner.setAttribute('role', 'alert');

        const icon = element('i', 'bi bi-exclamation-triangle');
        icon.setAttribute('aria-hidden', 'true');
        const message = element('span', '', 'Dashboard data could not be loaded. Check the connection and try again.');
        message.classList.add('flex-grow-1');

        const retry = element('button', 'btn btn-sm btn-outline-primary', 'Retry');
        retry.type = 'button';
        retry.addEventListener('click', () => {
            banner.remove();
            load();
        });

        banner.append(icon, message, retry);
        root.prepend(banner);

        root.dataset.error = 'true';
    }

    async function load() {
        try {
            const response = await fetch(endpoint, {
                headers: { Accept: 'application/json' },
                cache: 'no-store',
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            render(await response.json());
        } catch (error) {
            fail();
        }
    }

    load();
}
