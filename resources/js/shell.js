/* ==========================================================================
   shell.js — sidebar collapse, active indicator, search shortcuts, flash
   ========================================================================== */

const SIDEBAR_KEY = 'pos-sidebar';

function isDesktop() {
    return window.matchMedia('(min-width: 1200px)').matches;
}

/* --------------------------------------------------------------------------
   Sidebar collapse
   -------------------------------------------------------------------------- */
function syncSidebarButton() {
    const toggle = document.getElementById('sidebarToggle');
    if (!toggle) return;

    const collapsed = document.documentElement.getAttribute('data-sidebar') === 'collapsed';
    toggle.setAttribute('aria-pressed', collapsed ? 'true' : 'false');
    toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
}

function initSidebar() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('appSidebar');

    syncSidebarButton();

    toggle?.addEventListener('click', () => {
        const collapsed = document.documentElement.getAttribute('data-sidebar') === 'collapsed';
        const next = collapsed ? 'expanded' : 'collapsed';

        if (next === 'collapsed') {
            document.documentElement.setAttribute('data-sidebar', 'collapsed');
        } else {
            document.documentElement.removeAttribute('data-sidebar');
        }

        try {
            localStorage.setItem(SIDEBAR_KEY, next);
        } catch (error) {
            /* storage may be unavailable — collapse still works for this page */
        }

        syncSidebarButton();
        window.requestAnimationFrame(() => positionIndicators());
    });

    // On tablet/mobile the drawer closes when a section is chosen. Navigation
    // itself is left untouched — hiding is a courtesy, not a click blocker.
    sidebar?.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            window.bootstrap?.Offcanvas.getInstance(sidebar)?.hide();
        });
    });
}

/* --------------------------------------------------------------------------
   Sliding active indicator — one per nav list
   -------------------------------------------------------------------------- */
function positionIndicators() {
    document.querySelectorAll('.nav-list').forEach((list) => {
        const indicator = list.querySelector('.nav-indicator');
        const active = list.querySelector('.nav-link.active');
        if (!indicator) return;

        if (!active) {
            indicator.style.opacity = '0';
            return;
        }

        const top = active.offsetTop;
        indicator.style.height = `${active.offsetHeight}px`;
        indicator.style.transform = `translateY(${top}px)`;
        indicator.style.opacity = '1';
    });
}

function initIndicator() {
    positionIndicators();

    let frame = 0;
    const schedule = () => {
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(positionIndicators);
    };

    window.addEventListener('resize', schedule, { passive: true });

    const sidebar = document.getElementById('appSidebar');
    sidebar?.addEventListener('shown.bs.offcanvas', () => {
        window.requestAnimationFrame(positionIndicators);
    });

    sidebar?.addEventListener('transitionend', (event) => {
        if (event.propertyName === 'transform') positionIndicators();
    });

    // Web fonts can change link metrics after first paint.
    if (document.fonts?.ready) {
        document.fonts.ready.then(() => window.requestAnimationFrame(positionIndicators));
    }
}

/* --------------------------------------------------------------------------
   Global search shortcut: "/" and Ctrl/Cmd+K
   -------------------------------------------------------------------------- */
function isTypingTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    const tag = target.tagName;
    return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
    );
}

function initSearchShortcuts() {
    const form = document.querySelector('[data-global-search]');
    const input = form?.querySelector('[data-search-input]');
    if (!input) return;

    const isMac = /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);
    const kbd = form.querySelector('[data-search-kbd]');
    if (kbd) kbd.textContent = isMac ? '⌘ K' : 'Ctrl K';

    document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();

        if ((event.ctrlKey || event.metaKey) && key === 'k') {
            event.preventDefault();
            input.focus();
            input.select();
            return;
        }

        if (key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
            if (isTypingTarget(event.target)) return;
            event.preventDefault();
            input.focus();
            input.select();
        }
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            input.blur();
        }
    });
}

/* --------------------------------------------------------------------------
   Flash message → toast
   -------------------------------------------------------------------------- */
function initFlash() {
    const flash = document.querySelector('[data-flash-status]');
    if (!flash || typeof window.posToast !== 'function') return;

    const type = flash.getAttribute('data-flash-type') || 'success';
    const message = flash.getAttribute('data-flash-status');
    if (!message) return;

    window.posToast({ type, title: type === 'success' ? 'Done' : 'Heads up', message });
    flash.remove();
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
export function initShell() {
    initSidebar();
    initIndicator();
    initSearchShortcuts();
    initFlash();
}
