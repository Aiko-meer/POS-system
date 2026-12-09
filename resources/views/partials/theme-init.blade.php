{{-- Applies the stored or OS theme before any CSS paints: no flash. --}}
<script>
    (function () {
        try {
            var key = 'pos-theme';
            var stored = localStorage.getItem(key);
            var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            var theme = (stored === 'light' || stored === 'dark') ? stored : (prefersDark ? 'dark' : 'light');
            var root = document.documentElement;
            root.setAttribute('data-theme', theme);
            root.setAttribute('data-bs-theme', theme);
            root.style.colorScheme = theme;
        } catch (error) {
            /* keep the light default */
        }
    })();
</script>
