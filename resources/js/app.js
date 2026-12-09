import * as bootstrap from 'bootstrap';
import { initTheme } from './theme';
import { initShell } from './shell';
import { initAuth } from './auth';
import { initDashboard } from './dashboard';

window.bootstrap = bootstrap;

initTheme();

const TOAST_ICONS = {
    success: 'bi-check2-circle',
    warning: 'bi-exclamation-triangle',
    danger: 'bi-x-octagon',
    info: 'bi-info-circle',
};

function toastStack() {
    let stack = document.querySelector('.toast-stack');

    if (!stack) {
        stack = document.createElement('div');
        stack.className = 'toast-stack';
        stack.setAttribute('aria-live', 'polite');
        stack.setAttribute('aria-atomic', 'false');
        document.body.appendChild(stack);
    }

    return stack;
}

export function showToast({ type = 'info', title = '', message = '', timeout = 4200 } = {}) {
    const stack = toastStack();
    const item = document.createElement('div');
    item.className = `toast-item toast-${type}`;
    item.setAttribute('role', type === 'danger' || type === 'warning' ? 'alert' : 'status');

    const icon = document.createElement('i');
    icon.className = `bi ${TOAST_ICONS[type] ?? TOAST_ICONS.info} toast-icon`;
    icon.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    body.className = 'flex-grow-1';

    if (title) {
        const heading = document.createElement('span');
        heading.className = 'toast-title';
        heading.textContent = title;
        body.appendChild(heading);
    }

    if (message) {
        const text = document.createElement('span');
        text.className = 'toast-message';
        text.textContent = message;
        body.appendChild(text);
    }

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn-close-toast';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.innerHTML = '&times;';

    const dismiss = () => {
        item.classList.add('is-leaving');
        item.addEventListener('animationend', () => item.remove(), { once: true });
        window.setTimeout(() => item.remove(), 400);
    };

    close.addEventListener('click', dismiss);

    item.append(icon, body, close);
    stack.appendChild(item);

    if (timeout > 0) {
        window.setTimeout(dismiss, timeout);
    }

    return item;
}

window.posToast = showToast;

initShell();
initAuth();
initDashboard();
