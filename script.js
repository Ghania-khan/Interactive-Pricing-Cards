/* =====================================================================
   Lumora — Advanced Pricing Platform  |  script.js  (Vanilla JavaScript)

   Sections
   01. Configuration & data
   02. Helpers (DOM, money, icons, number animation)
   03. Pricing engine (calculations)
   04. Rendering (cards, comparison table)
   05. Billing toggle & savings banner
   06. Filter system
   07. Plan selection modal
   08. Toast notifications
   09. FAQ accordion
   10. Theme switching (localStorage)
   11. Navigation, scroll effects, reveal, counters
   12. Micro-interactions (ripple, pointer glow)
   13. Initialisation
   ===================================================================== */
(() => {
  'use strict';

  /* ===================================================================
     01. CONFIGURATION & DATA
     =================================================================== */

  /** Discount applied to the yearly price (percentage off monthly × 12). */
  const ANNUAL_DISCOUNT_PCT = 20;
  const THEME_KEY = 'lumora-theme';

  /**
   * The four plans. Prices are stored in whole dollars per month;
   * every calculation is done in integer cents to avoid rounding errors.
   */
  const PLANS = [
    {
      id: 'starter', name: 'Starter', tier: 'basic', icon: 'rocket', monthly: 9,
      description: 'Everything you need to launch your first project with confidence.',
      cta: 'Get Starter',
      colors: { accent: '#0ea5e9', accent2: '#22d3ee', rgb: '14, 165, 233' },
      features: [
        { text: '5 GB cloud storage', included: true },
        { text: '1 team member', included: true },
        { text: 'Community support', included: true },
        { text: 'Basic analytics', included: true },
        { text: 'Native integrations', included: false },
        { text: 'Two-factor authentication', included: false },
        { text: 'API access', included: false },
        { text: 'Dedicated account manager', included: false }
      ]
    },
    {
      id: 'basic', name: 'Basic', tier: 'basic', icon: 'bolt', monthly: 19,
      description: 'For small teams that are ready to collaborate and grow together.',
      cta: 'Choose Basic',
      colors: { accent: '#6366f1', accent2: '#818cf8', rgb: '99, 102, 241' },
      features: [
        { text: '50 GB cloud storage', included: true },
        { text: '5 team members', included: true },
        { text: 'Email support (24h)', included: true },
        { text: 'Standard analytics', included: true },
        { text: '10 native integrations', included: true },
        { text: 'Two-factor authentication', included: true },
        { text: 'API access', included: false },
        { text: 'Dedicated account manager', included: false }
      ]
    },
    {
      id: 'premium', name: 'Premium', tier: 'premium', icon: 'crown', monthly: 49, popular: true,
      description: 'Advanced tools and priority support for fast-scaling businesses.',
      cta: 'Go Premium',
      colors: { accent: '#a855f7', accent2: '#ec4899', rgb: '168, 85, 247' },
      features: [
        { text: '500 GB cloud storage', included: true },
        { text: '25 team members', included: true },
        { text: 'Priority chat support', included: true },
        { text: 'Advanced analytics', included: true },
        { text: '50+ native integrations', included: true },
        { text: 'SSO & advanced security', included: true },
        { text: 'Full API access', included: true },
        { text: 'Dedicated account manager', included: false }
      ]
    },
    {
      id: 'enterprise', name: 'Enterprise', tier: 'premium', icon: 'building', monthly: 99,
      description: 'Custom-grade security, scale and service for large organizations.',
      cta: 'Choose Enterprise',
      colors: { accent: '#f59e0b', accent2: '#fb923c', rgb: '245, 158, 11' },
      features: [
        { text: 'Unlimited storage', included: true },
        { text: 'Unlimited team members', included: true },
        { text: '24/7 dedicated support', included: true },
        { text: 'Custom analytics suite', included: true },
        { text: 'Unlimited integrations', included: true },
        { text: 'SSO, audit logs & SLA', included: true },
        { text: 'Full API + webhooks', included: true },
        { text: 'Dedicated account manager', included: true }
      ]
    }
  ];

  /** Filter name → predicate describing which plans are visible. */
  const FILTERS = {
    all: () => true,
    basic: (plan) => plan.tier === 'basic',       // Starter + Basic
    premium: (plan) => plan.tier === 'premium'    // Premium + Enterprise
  };

  /** Comparison table content. Values: string | true (included) | false (not included). */
  const COMPARISON = [
    { category: 'Storage', icon: 'cloud', rows: [
      { label: 'Cloud storage', values: ['5 GB', '50 GB', '500 GB', 'Unlimited'] },
      { label: 'Max file upload size', values: ['100 MB', '1 GB', '10 GB', '100 GB'] }
    ]},
    { category: 'Users', icon: 'users', rows: [
      { label: 'Team members', values: ['1', '5', '25', 'Unlimited'] },
      { label: 'Guest access', values: [false, true, true, true] }
    ]},
    { category: 'Customer support', icon: 'headset', rows: [
      { label: 'Support channel', values: ['Community', 'Email', 'Priority chat', '24/7 dedicated'] },
      { label: 'Response time', values: ['72 hours', '24 hours', '4 hours', '1 hour'] },
      { label: 'Guided onboarding', values: [false, false, true, true] }
    ]},
    { category: 'Analytics', icon: 'chart', rows: [
      { label: 'Analytics level', values: ['Basic', 'Standard', 'Advanced', 'Custom suite'] },
      { label: 'Data retention', values: ['7 days', '30 days', '1 year', 'Unlimited'] },
      { label: 'CSV & PDF exports', values: [false, true, true, true] }
    ]},
    { category: 'Integrations', icon: 'plug', rows: [
      { label: 'Native integrations', values: [false, '10', '50+', 'Unlimited'] },
      { label: 'Webhooks', values: [false, true, true, true] },
      { label: 'Custom connectors', values: [false, false, false, true] }
    ]},
    { category: 'Security', icon: 'shield', rows: [
      { label: 'Encryption at rest & in transit', values: [true, true, true, true] },
      { label: 'Two-factor authentication', values: [false, true, true, true] },
      { label: 'Single sign-on (SSO)', values: [false, false, true, true] },
      { label: 'Audit logs & uptime SLA', values: [false, false, false, true] }
    ]},
    { category: 'Advanced features', icon: 'sparkle', rows: [
      { label: 'API access', values: [false, false, true, true] },
      { label: 'Custom branding', values: [false, false, true, true] },
      { label: 'Workflow automation', values: [false, true, true, true] },
      { label: 'Dedicated account manager', values: [false, false, false, true] }
    ]}
  ];

  /* Mutable application state */
  const state = {
    billing: 'monthly',        // 'monthly' | 'yearly'
    filter: 'all',             // 'all' | 'basic' | 'premium'
    selected: null,            // { planId, billing } once confirmed in the modal
    pendingPlanId: null,       // plan currently shown in the modal
    lastFocus: null            // element to return focus to after closing the modal
  };

  let filterTimer = null;

  /* ===================================================================
     02. HELPERS
     =================================================================== */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = () => motionQuery.matches;

  /** Returns markup for a sprite icon. */
  const icon = (name, extraClass = '') =>
    `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /** Formats integer cents as US dollars, e.g. 8640 → "$86.40". */
  const formatMoney = (cents) =>
    '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const getPlan = (id) => PLANS.find((plan) => plan.id === id);

  /**
   * Smoothly animates a numeric value stored on `el._value`.
   * `render(value)` is called every frame with the current integer value.
   */
  function animateValue(el, to, render, duration = 650) {
    const from = typeof el._value === 'number' ? el._value : to;
    cancelAnimationFrame(el._raf);

    if (reduceMotion() || from === to) {
      el._value = to;
      render(to);
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const value = progress < 1 ? Math.round(from + (to - from) * eased) : to;
      el._value = value;
      render(value);
      if (progress < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  /* ===================================================================
     03. PRICING ENGINE
     =================================================================== */

  /**
   * Calculates every figure for a plan in integer cents.
   *   fullYear   = monthly × 12
   *   yearlyTotal = fullYear × (100 − discount) / 100
   *   perMonth (yearly) = yearlyTotal / 12
   *   savings = fullYear − yearlyTotal
   */
  function getPricing(plan) {
    const monthlyCents = plan.monthly * 100;
    const fullYearCents = monthlyCents * 12;
    const yearlyTotalCents = Math.round((fullYearCents * (100 - ANNUAL_DISCOUNT_PCT)) / 100);
    const yearlyPerMonthCents = Math.round(yearlyTotalCents / 12);
    const savingsCents = fullYearCents - yearlyTotalCents;
    const savingsPercent = Math.round((savingsCents / fullYearCents) * 100);
    return { monthlyCents, fullYearCents, yearlyTotalCents, yearlyPerMonthCents, savingsCents, savingsPercent };
  }

  /** Price per month for the active billing period. */
  const getDisplayCents = (plan, billing = state.billing) => {
    const pricing = getPricing(plan);
    return billing === 'yearly' ? pricing.yearlyPerMonthCents : pricing.monthlyCents;
  };

  const getVisiblePlans = () => PLANS.filter(FILTERS[state.filter]);

  /* ===================================================================
     04. RENDERING
     =================================================================== */

  /** Builds the HTML for one pricing card. */
  function planCardTemplate(plan) {
    const { accent, accent2, rgb } = plan.colors;
    const tierLabel = plan.tier === 'basic' ? 'Basic tier' : 'Premium tier';
    const features = plan.features.map((feature) => `
      <li class="feature ${feature.included ? 'is-included' : 'is-excluded'}">
        <span class="feat-mark">${icon(feature.included ? 'check' : 'x')}</span>
        <span>${feature.text}</span>
        <span class="sr-only">${feature.included ? '(included)' : '(not included)'}</span>
      </li>`).join('');

    return `
      <article class="plan-card${plan.popular ? ' is-popular' : ''}" data-plan="${plan.id}" data-tier="${plan.tier}"
               style="--accent:${accent};--accent-2:${accent2};--accent-rgb:${rgb}" aria-labelledby="plan-${plan.id}-name">
        ${plan.popular ? `<span class="popular-badge">${icon('star')} MOST POPULAR</span>` : ''}
        <div class="plan-head">
          <span class="plan-icon">${icon(plan.icon)}</span>
          <div>
            <h3 class="plan-name" id="plan-${plan.id}-name">${plan.name}</h3>
            <span class="plan-tier">${tierLabel}</span>
          </div>
        </div>
        <p class="plan-desc">${plan.description}</p>

        <div class="price">
          <span class="price-visual" aria-hidden="true" style="display:contents">
            <span class="price-currency">$</span><span class="price-whole" data-role="whole">0</span><span class="price-cents" data-role="cents">.00</span>
            <span class="price-period">/ month</span>
          </span>
          <span class="sr-only" data-role="price-sr"></span>
        </div>
        <p class="price-billing" data-role="billing-note"></p>
        <p class="price-save" data-role="save-note"></p>

        <hr class="plan-divider">
        <ul class="feature-list" aria-label="${plan.name} plan features">${features}</ul>
        <button class="btn btn-plan" type="button" data-select-plan="${plan.id}" data-cta="${plan.cta}">${plan.cta}</button>
      </article>`;
  }

  /** Renders all four cards and applies the initial prices. */
  function renderPlans() {
    const grid = $('#pricing-grid');
    grid.insertAdjacentHTML('beforeend', PLANS.map(planCardTemplate).join(''));
    grid.dataset.visible = String(PLANS.length);
    PLANS.forEach((plan) => updateCard(plan.id, { animate: false }));
    updateSelectionUI();
  }

  /** Updates price, billing note and savings note on one card. */
  function updateCard(planId, { animate = true } = {}) {
    const plan = getPlan(planId);
    const card = $(`.plan-card[data-plan="${planId}"]`);
    if (!plan || !card) return;

    const pricing = getPricing(plan);
    const yearly = state.billing === 'yearly';
    const target = yearly ? pricing.yearlyPerMonthCents : pricing.monthlyCents;
    const wholeEl = $('[data-role="whole"]', card);
    const centsEl = $('[data-role="cents"]', card);

    const render = (value) => {
      wholeEl.textContent = Math.floor(value / 100).toLocaleString('en-US');
      centsEl.textContent = '.' + String(value % 100).padStart(2, '0');
    };
    if (animate) animateValue(wholeEl, target, render);
    else { cancelAnimationFrame(wholeEl._raf); wholeEl._value = target; render(target); }

    $('[data-role="price-sr"]', card).textContent =
      `${formatMoney(target)} per month, billed ${yearly ? 'yearly' : 'monthly'}`;

    $('[data-role="billing-note"]', card).textContent = yearly
      ? `Billed ${formatMoney(pricing.yearlyTotalCents)} per year`
      : 'Billed monthly · cancel anytime';

    $('[data-role="save-note"]', card).innerHTML = yearly
      ? `${icon('tag')} Save ${pricing.savingsPercent}% · ${formatMoney(pricing.savingsCents)}/yr`
      : `Yearly saves ${formatMoney(pricing.savingsCents)}/yr`;

    card.classList.toggle('is-yearly', yearly);
  }

  /** Builds the comparison table from the COMPARISON data. */
  function renderComparison() {
    const table = $('#compare-table');

    const headCells = PLANS.map((plan) => `
      <th scope="col" class="${plan.popular ? 'is-popular-col' : ''}">
        <span class="th-plan" style="--c1:${plan.colors.accent};--c2:${plan.colors.accent2}">
          <span class="th-icon">${icon(plan.icon)}</span>
          <span class="th-name">${plan.name}</span>
          ${plan.popular ? '<span class="th-tag">MOST POPULAR</span>' : ''}
        </span>
      </th>`).join('');
    $('thead', table).innerHTML = `<tr><th scope="col"><span class="sr-only">Feature</span></th>${headCells}</tr>`;

    const priceRow = `
      <tr class="feature-row price-row">
        <th scope="row">Price</th>
        ${PLANS.map((plan) => `<td data-label="${plan.name}" data-compare-price="${plan.id}" class="${plan.popular ? 'is-popular-col' : ''}"></td>`).join('')}
      </tr>`;

    const body = COMPARISON.map((group) => {
      const rows = group.rows.map((row) => `
        <tr class="feature-row">
          <th scope="row">${row.label}</th>
          ${row.values.map((value, index) => {
            const plan = PLANS[index];
            return `<td data-label="${plan.name}" class="${plan.popular ? 'is-popular-col' : ''}">${compareCell(value)}</td>`;
          }).join('')}
        </tr>`).join('');
      return `
        <tr class="cat-row"><th scope="colgroup" colspan="${PLANS.length + 1}"><span>${icon(group.icon)} ${group.category}</span></th></tr>
        ${rows}`;
    }).join('');
    $('tbody', table).innerHTML = priceRow + body;

    $('tfoot', table).innerHTML = `
      <tr class="cta-row">
        <td></td>
        ${PLANS.map((plan) => `
          <td class="${plan.popular ? 'is-popular-col' : ''}">
            <button class="btn ${plan.popular ? 'btn-primary' : 'btn-ghost'}" type="button" data-select-plan="${plan.id}" data-cta="${plan.cta}">${plan.cta}</button>
          </td>`).join('')}
      </tr>`;

    updateComparePrices();
  }

  /** Renders a comparison cell: ✓, ✗ or text. */
  function compareCell(value) {
    if (value === true) return `<span class="cell-yes">${icon('check')}<span class="sr-only">Included</span></span>`;
    if (value === false) return `<span class="cell-no">${icon('x')}<span class="sr-only">Not included</span></span>`;
    return `<span class="cell-text">${value}</span>`;
  }

  /** Keeps the price row of the comparison table in sync with the billing period. */
  function updateComparePrices() {
    PLANS.forEach((plan) => {
      const cell = $(`[data-compare-price="${plan.id}"]`);
      if (!cell) return;
      const yearly = state.billing === 'yearly';
      cell.innerHTML = `${formatMoney(getDisplayCents(plan))}<small>${yearly ? '/mo · billed yearly' : '/mo · billed monthly'}</small>`;
    });
  }

  /** Marks the confirmed plan on cards and table buttons. */
  function updateSelectionUI() {
    $$('[data-select-plan]').forEach((button) => {
      const isSelected = state.selected && state.selected.planId === button.dataset.selectPlan;
      button.classList.toggle('is-selected', Boolean(isSelected));
      button.innerHTML = isSelected ? `${icon('check')} Selected` : button.dataset.cta;
    });
    $$('.plan-card').forEach((card) => {
      card.classList.toggle('is-selected', Boolean(state.selected && state.selected.planId === card.dataset.plan));
    });
  }

  /* ===================================================================
     05. BILLING TOGGLE & SAVINGS BANNER
     =================================================================== */

  function setBilling(mode) {
    if (mode !== 'monthly' && mode !== 'yearly') return;
    const changed = state.billing !== mode;
    state.billing = mode;

    const yearly = mode === 'yearly';
    $('#billing-switch').setAttribute('aria-checked', String(yearly));
    $$('[data-billing]').forEach((button) => button.classList.toggle('is-active', button.dataset.billing === mode));

    if (!changed) return;
    PLANS.forEach((plan) => updateCard(plan.id, { animate: true }));
    updateComparePrices();
    updateSavingsBanner();
  }

  /** Updates the banner showing combined annual savings for the visible plans. */
  function updateSavingsBanner() {
    const banner = $('#savings-banner');
    const yearly = state.billing === 'yearly';
    const visible = getVisiblePlans();
    const totalSavings = visible.reduce((sum, plan) => sum + getPricing(plan).savingsCents, 0);
    const count = visible.length;
    const planWord = count === 1 ? 'plan' : 'plans';

    banner.classList.toggle('is-yearly', yearly);
    $('#savings-text').textContent = yearly
      ? `Yearly billing active — you save ${ANNUAL_DISCOUNT_PCT}%. Combined savings across the ${count} ${planWord} shown:`
      : `Switch to yearly billing and save ${ANNUAL_DISCOUNT_PCT}%. Potential savings across the ${count} ${planWord} shown:`;

    const amountEl = $('#savings-amount');
    animateValue(amountEl, totalSavings, (value) => { amountEl.textContent = formatMoney(value); }, 700);
  }

  /* ===================================================================
     06. FILTER SYSTEM
     =================================================================== */

  function setFilter(name) {
    if (!FILTERS[name]) return;
    state.filter = name;

    $$('[data-filter]').forEach((button) => {
      const active = button.dataset.filter === name;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const cards = $$('.plan-card');
    const shouldShow = (card) => FILTERS[name](getPlan(card.dataset.plan));

    // Phase 1 — fade out the cards that no longer match.
    clearTimeout(filterTimer);
    cards.forEach((card) => {
      if (!shouldShow(card) && !card.hidden) card.classList.add('is-leaving');
    });

    // Phase 2 — after the exit animation, hide them and animate the others in.
    const delay = reduceMotion() ? 0 : 280;
    filterTimer = setTimeout(() => {
      let order = 0;
      cards.forEach((card) => {
        if (shouldShow(card)) {
          const wasHidden = card.hidden;
          card.hidden = false;
          card.classList.remove('is-leaving');
          if (wasHidden) {
            card.style.setProperty('--enter-delay', `${order * 80}ms`);
            card.classList.add('is-entering');
          }
          order += 1;
        } else {
          card.hidden = true;
          card.classList.remove('is-leaving', 'is-entering');
        }
      });
      $('#pricing-grid').dataset.visible = String(order); // lets CSS centre 1–2 cards
      updateFilterStatus();
      updateSavingsBanner();
    }, delay);
  }

  function updateFilterStatus() {
    const visible = getVisiblePlans();
    const names = visible.map((plan) => plan.name);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    $('#filter-status').textContent = `Showing ${visible.length} of ${PLANS.length} plans: ${list}.`;
  }

  /* ===================================================================
     07. PLAN SELECTION MODAL
     =================================================================== */

  function openModal(planId) {
    const plan = getPlan(planId);
    if (!plan) return;

    const modal = $('#plan-modal');
    const dialog = $('.modal-dialog', modal);
    const pricing = getPricing(plan);
    const yearly = state.billing === 'yearly';

    state.pendingPlanId = planId;
    state.lastFocus = document.activeElement;

    dialog.style.setProperty('--accent', plan.colors.accent);
    dialog.style.setProperty('--accent-2', plan.colors.accent2);
    dialog.style.setProperty('--accent-rgb', plan.colors.rgb);

    $('#modal-icon').innerHTML = icon(plan.icon);
    $('#modal-title').textContent = `Confirm your ${plan.name} plan`;
    $('#modal-plan').textContent = plan.name;
    $('#modal-billing').textContent = yearly ? `Yearly (save ${pricing.savingsPercent}%)` : 'Monthly';
    $('#modal-price').textContent = `${formatMoney(getDisplayCents(plan))} / month`;
    $('#modal-total').textContent = yearly
      ? `${formatMoney(pricing.yearlyTotalCents)} per year`
      : `${formatMoney(pricing.monthlyCents)} per month`;
    $('#modal-save').textContent = yearly
      ? `${formatMoney(pricing.savingsCents)} saved`
      : `${formatMoney(pricing.savingsCents)} with yearly`;

    modal.hidden = false;
    document.body.classList.add('modal-open');
    // Next frame so the CSS transition runs.
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('is-open')));
    $('#modal-confirm').focus({ preventScroll: true });
    document.addEventListener('keydown', handleModalKeys);
  }

  function closeModal({ restoreFocus = true } = {}) {
    const modal = $('#plan-modal');
    if (modal.hidden) return;

    modal.classList.remove('is-open');
    document.removeEventListener('keydown', handleModalKeys);
    document.body.classList.remove('modal-open');

    const finish = () => { modal.hidden = true; };
    if (reduceMotion()) finish(); else setTimeout(finish, 320);

    if (restoreFocus && state.lastFocus && document.contains(state.lastFocus)) {
      state.lastFocus.focus({ preventScroll: true });
    }
    state.pendingPlanId = null;
  }

  /** Confirms the plan, closes the modal and shows a toast. */
  function confirmSelection() {
    const plan = getPlan(state.pendingPlanId);
    if (!plan) return;
    const yearly = state.billing === 'yearly';
    const pricing = getPricing(plan);

    state.selected = { planId: plan.id, billing: state.billing };
    closeModal();
    updateSelectionUI();

    showToast({
      type: 'success',
      title: `${plan.name} plan selected!`,
      message: `${yearly ? 'Yearly' : 'Monthly'} billing at ${formatMoney(getDisplayCents(plan))}/month` +
        `${yearly ? ` (${formatMoney(pricing.yearlyTotalCents)}/year)` : ''}. Demo only — no payment was taken.`
    });
  }

  /** Escape closes the modal; Tab is trapped inside the dialog. */
  function handleModalKeys(event) {
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key !== 'Tab') return;

    const dialog = $('#plan-modal .modal-dialog');
    const focusable = $$('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])', dialog);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }

  /* ===================================================================
     08. TOAST NOTIFICATIONS
     =================================================================== */

  function showToast({ type = 'info', title = '', message = '', duration = 5000 }) {
    const region = $('#toast-region');
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icon(type === 'success' ? 'check-circle' : 'info')}</span>
      <div class="toast-body"><p class="toast-title"></p><p class="toast-msg"></p></div>
      <button class="toast-close" type="button" aria-label="Dismiss notification">${icon('x')}</button>
      <span class="toast-bar" style="animation-duration:${duration}ms"></span>`;
    $('.toast-title', toast).textContent = title;
    $('.toast-msg', toast).textContent = message;
    region.appendChild(toast);

    // Keep at most four toasts on screen.
    while (region.children.length > 4) removeToast(region.firstElementChild);

    const timer = setTimeout(() => removeToast(toast), duration);
    $('.toast-close', toast).addEventListener('click', () => { clearTimeout(timer); removeToast(toast); });
  }

  function removeToast(toast) {
    if (!toast || toast.classList.contains('is-leaving')) return;
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 360);
  }

  /* ===================================================================
     09. FAQ ACCORDION
     =================================================================== */

  function toggleFaq(button) {
    const item = button.closest('.faq-item');
    const willOpen = button.getAttribute('aria-expanded') !== 'true';

    // Only one answer open at a time.
    $$('.faq-item.is-open').forEach((openItem) => {
      if (openItem !== item) {
        openItem.classList.remove('is-open');
        $('.faq-q', openItem).setAttribute('aria-expanded', 'false');
      }
    });
    item.classList.toggle('is-open', willOpen);
    button.setAttribute('aria-expanded', String(willOpen));
  }

  /* ===================================================================
     10. THEME SWITCHING
     =================================================================== */

  function applyTheme(theme, { persist = false } = {}) {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);

    const toggle = $('#theme-toggle');
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#060a1c' : '#f3f5ff');

    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* storage blocked – ignore */ }
    }
  }

  function initTheme() {
    let theme = 'dark';
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') theme = saved;
    } catch (error) { /* ignore */ }
    applyTheme(theme);
    $('#theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, { persist: true });
    });
  }

  /* ===================================================================
     11. NAVIGATION, SCROLL EFFECTS, REVEAL, COUNTERS
     =================================================================== */

  function initNavigation() {
    const header = $('.site-header');
    const progress = $('#scroll-progress');
    const nav = $('#primary-nav');
    const menuButton = $('#menu-toggle');

    // Sticky header style + scroll progress bar (throttled with rAF).
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        header.classList.toggle('is-scrolled', window.scrollY > 10);
        progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !event.target.closest('.nav, .menu-toggle')) setMenu(false);
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });

    // Scroll-spy: highlight the nav link of the section in view.
    const links = $$('.nav-link');
    const sections = links.map((link) => $(link.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            const active = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach((section) => spy.observe(section));
    }
  }

  /** Fades elements in as they enter the viewport. */
  function initReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion()) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
    items.forEach((item) => observer.observe(item));
  }

  /** Counts statistics up from zero when they scroll into view. */
  function initCounters() {
    const counters = $$('[data-count]');
    const format = (el, value) => {
      const decimals = Number(el.dataset.decimals || 0);
      const actual = value / Math.pow(10, decimals);
      el.textContent = (el.dataset.prefix || '') +
        actual.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
        (el.dataset.suffix || '');
    };
    const run = (el) => {
      const decimals = Number(el.dataset.decimals || 0);
      const target = Math.round(parseFloat(el.dataset.count) * Math.pow(10, decimals));
      el._value = 0;
      animateValue(el, target, (value) => format(el, value), 1900);
    };

    if (!('IntersectionObserver' in window) || reduceMotion()) return; // static final values stay in the HTML
    counters.forEach((el) => format(el, 0));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { run(entry.target); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => observer.observe(el));
  }

  /* ===================================================================
     12. MICRO-INTERACTIONS
     =================================================================== */

  /** Material-style ripple on every .btn click. */
  function addRipple(event) {
    const button = event.target.closest('.btn');
    if (!button || reduceMotion()) return;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${(event.clientX || rect.left + rect.width / 2) - rect.left - size / 2}px`;
    ripple.style.top = `${(event.clientY || rect.top + rect.height / 2) - rect.top - size / 2}px`;
    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  /** Makes the gradient glow follow the pointer on cards. */
  function trackPointerGlow(event) {
    const card = event.target.closest('.plan-card, .glow-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  /* ===================================================================
     13. INITIALISATION
     =================================================================== */

  function bindEvents() {
    // One delegated click handler keeps the code compact and works for rendered cards.
    document.addEventListener('click', (event) => {
      addRipple(event);

      const selectButton = event.target.closest('[data-select-plan]');
      if (selectButton) { openModal(selectButton.dataset.selectPlan); return; }

      const billingButton = event.target.closest('[data-billing]');
      if (billingButton) { setBilling(billingButton.dataset.billing); return; }

      if (event.target.closest('#billing-switch')) {
        setBilling(state.billing === 'yearly' ? 'monthly' : 'yearly');
        return;
      }

      const filterButton = event.target.closest('[data-filter]');
      if (filterButton) { setFilter(filterButton.dataset.filter); return; }

      const faqButton = event.target.closest('.faq-q');
      if (faqButton) { toggleFaq(faqButton); return; }

      if (event.target.closest('[data-close-modal]')) { closeModal(); return; }

      const demoLink = event.target.closest('[data-demo-link]');
      if (demoLink) {
        event.preventDefault();
        showToast({ type: 'info', title: demoLink.textContent.trim(), message: 'This page is not part of the frontend demo.', duration: 3500 });
      }
    });

    $('#modal-confirm').addEventListener('click', confirmSelection);
    document.addEventListener('pointermove', trackPointerGlow, { passive: true });
  }

  function init() {
    $('#year').textContent = new Date().getFullYear();
    $$('[data-discount-text]').forEach((el) => { el.textContent = `${ANNUAL_DISCOUNT_PCT}%`; });
    $$('[data-discount-pill]').forEach((el) => { el.textContent = `Save ${ANNUAL_DISCOUNT_PCT}%`; });

    initTheme();
    renderPlans();
    renderComparison();
    updateFilterStatus();
    updateSavingsBanner();
    bindEvents();
    initNavigation();
    initReveal();
    initCounters();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
