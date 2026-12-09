/**
 * auth.js — sign-in experience for the Hardware POS
 *
 * Password reveal, inline required/format checks before the request leaves the
 * browser, the shake on a rejected attempt, the submit loading state, and the
 * local-only demo account fillers.
 */

const REVEAL_LABELS = {
    show: 'Show password',
    hide: 'Hide password',
};

function fieldWrapper(input) {
    return input.closest('.auth-field');
}

function errorElement(input) {
    return document.querySelector(`[data-error-for="${input.id}"]`);
}

function setError(input, message) {
    const wrapper = fieldWrapper(input);
    const error = errorElement(input);

    if (!wrapper || !error) {
        return;
    }

    wrapper.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    error.hidden = false;

    const text = error.querySelector('[data-error-text]');

    if (text) {
        text.textContent = message;
    }
}

function clearError(input) {
    const wrapper = fieldWrapper(input);
    const error = errorElement(input);

    if (wrapper) {
        wrapper.classList.remove('has-error');
    }

    input.removeAttribute('aria-invalid');
    input.classList.remove('is-invalid');

    if (error) {
        error.hidden = true;
    }
}

function shake(form) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    form.dataset.shakeCount = String((Number(form.dataset.shakeCount) || 0) + 1);
    form.classList.remove('is-shaking');
    // Force a reflow so the animation can replay on repeated failures.
    void form.offsetWidth;
    form.classList.add('is-shaking');

    form.addEventListener('animationend', () => form.classList.remove('is-shaking'), { once: true });
}

function setLoading(button, loading) {
    if (!button) {
        return;
    }

    button.classList.toggle('is-loading', loading);
    button.disabled = loading;

    const idle = button.querySelector('.auth-submit-idle');
    const busy = button.querySelector('.auth-submit-busy');

    if (idle) {
        idle.hidden = loading;
    }

    if (busy) {
        busy.hidden = !loading;
    }

    button.setAttribute('aria-busy', loading ? 'true' : 'false');
}

function isEmail(input) {
    return input.type === 'email' || input.getAttribute('inputmode') === 'email';
}

function validate(form) {
    const inputs = Array.from(form.querySelectorAll('input[required]'));
    let firstInvalid = null;

    inputs.forEach((input) => {
        const value = input.value.trim();
        let message = '';

        if (value === '') {
            message = input.dataset.requiredMessage || 'This field is required.';
        } else if (isEmail(input) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            message = input.dataset.typeMessage || 'Enter a valid email address.';
        } else if (input.minLength > 0 && value.length < input.minLength) {
            message = input.dataset.minMessage || `Use at least ${input.minLength} characters.`;
        } else if (input.dataset.match) {
            const other = document.getElementById(input.dataset.match);

            if (other && other.value !== value) {
                message = input.dataset.matchMessage || 'The values do not match.';
            }
        }

        if (message) {
            setError(input, message);
            firstInvalid = firstInvalid || input;
        } else {
            clearError(input);
        }
    });

    if (firstInvalid) {
        shake(form);
        firstInvalid.focus();
    }

    return firstInvalid === null;
}

function initReveal() {
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-password-toggle]');

        if (!button) {
            return;
        }

        const input = document.getElementById(button.getAttribute('aria-controls') || '');
        const icon = button.querySelector('[data-reveal-icon]');

        if (!input) {
            return;
        }

        const reveal = input.type === 'password';

        input.type = reveal ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(reveal));
        button.setAttribute('aria-label', reveal ? REVEAL_LABELS.hide : REVEAL_LABELS.show);
        button.setAttribute('title', reveal ? REVEAL_LABELS.hide : REVEAL_LABELS.show);

        if (icon) {
            icon.classList.toggle('bi-eye', !reveal);
            icon.classList.toggle('bi-eye-slash', reveal);
        }

        input.focus({ preventScroll: true });
    });
}

function initForms() {
    document.querySelectorAll('[data-auth-form]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            if (!validate(form)) {
                event.preventDefault();
                return;
            }

            setLoading(form.querySelector('[data-auth-submit]'), true);
        });

        form.querySelectorAll('input[required]').forEach((input) => {
            input.addEventListener('input', () => {
                if (input.value.trim() !== '') {
                    clearError(input);
                }
            });
        });

        // A server rejection gets the same shake as a local one.
        if (form.classList.contains('has-server-error')) {
            shake(form);

            const invalid = form.querySelector('[aria-invalid="true"]');

            if (invalid) {
                invalid.focus({ preventScroll: false });
            }
        }
    });

    // Restore browser back-forward cache without a spinner stuck on.
    window.addEventListener('pageshow', () => {
        document.querySelectorAll('[data-auth-submit]').forEach((button) => setLoading(button, false));
    });
}

function initDemoFill() {
    document.querySelectorAll('[data-demo-login]').forEach((button) => {
        button.addEventListener('click', () => {
            const form = document.querySelector('[data-auth-form]');
            const login = form?.querySelector('input[name="login"]');
            const password = form?.querySelector('input[name="password"]');

            if (!login || !password) {
                return;
            }

            login.value = button.dataset.demoLogin || '';
            password.value = button.dataset.demoPassword || '';

            clearError(login);
            clearError(password);
            password.focus({ preventScroll: true });
        });
    });
}

export function initAuth() {
    if (!document.querySelector('[data-auth-form]')) {
        return;
    }

    initReveal();
    initForms();
    initDemoFill();
}
