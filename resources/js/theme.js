/**
 * theme.js — theme engine for the Hardware POS
 *
 * The inline script in the layout head applies the initial theme before first
 * paint. This module keeps controls in sync, handles the toggle, persists the
 * manual choice, and follows the OS only while no manual choice exists.
 */

const STORAGE_KEY = 'pos-theme';
const root = document.documentElement;
const media = window.matchMedia('(prefers-color-scheme: dark)');

function readStoredTheme() {
    try {
        const value = localStorage.getItem(STORAGE_KEY);

        return value === 'light' || value === 'dark' ? value : null;
    } catch {
        return null;
    }
}

export function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function syncControls() {
    const isDark = currentTheme() === 'dark';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
        button.setAttribute('aria-pressed', String(isDark));
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
    });

    document.querySelectorAll('[data-theme-label]').forEach((element) => {
        element.textContent = isDark ? 'Dark' : 'Light';
    });

    const meta = document.querySelector('meta[name="theme-color"]');

    if (meta) {
        meta.setAttribute('content', isDark ? '#07142A' : '#0B1F3A');
    }
}

function applyTheme(theme, persist = false) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    root.style.colorScheme = theme;

    if (persist) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            /* storage unavailable — theme still applies for this visit */
        }
    }

    syncControls();
    window.dispatchEvent(new CustomEvent('pos:themechange', { detail: { theme } }));
}

export function toggleTheme() {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
}

export function initTheme() {
    syncControls();

    document.addEventListener('click', (event) => {
        if (event.target.closest('[data-theme-toggle]')) {
            toggleTheme();
        }
    });

    media.addEventListener('change', (event) => {
        if (!readStoredTheme()) {
            applyTheme(event.matches ? 'dark' : 'light');
        }
    });
}
