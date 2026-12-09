<aside class="auth-brand" aria-label="{{ config('app.name') }}">
    <div class="auth-drift" aria-hidden="true">
        <i class="bi bi-wrench-adjustable"></i>
        <i class="bi bi-nut"></i>
        <i class="bi bi-hammer"></i>
        <i class="bi bi-gear"></i>
        <i class="bi bi-rulers"></i>
        <i class="bi bi-tools"></i>
        <i class="bi bi-screwdriver"></i>
        <i class="bi bi-boxes"></i>
    </div>

    <a class="auth-brand-logo" href="{{ url('/') }}">
        <span class="brand-logo auth-logo" aria-hidden="true"><i class="bi bi-box-seam"></i></span>
        <span class="auth-brand-name">
            <strong>{{ config('app.name') }}</strong>
            <small>Inventory &amp; Point of Sale</small>
        </span>
    </a>

    <div class="auth-brand-copy">
        <p class="auth-brand-eyebrow">Built for the counter</p>
        <h1>Every sale, every shelf, accounted for.</h1>
        <p class="auth-brand-lede">
            A fast cashier flow with honest stock counts and receipts your customers can keep.
        </p>
    </div>

    <ul class="auth-brand-points">
        <li><i class="bi bi-search" aria-hidden="true"></i>Search by name or SKU</li>
        <li><i class="bi bi-cash-stack" aria-hidden="true"></i>Cash sessions that reconcile</li>
        <li><i class="bi bi-receipt-cutoff" aria-hidden="true"></i>58mm and 80mm receipts</li>
    </ul>

    <p class="auth-brand-foot">Single branch · VAT and non-VAT · {{ date('Y') }}</p>
</aside>
