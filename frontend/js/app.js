/* Common app JS */
(function(){
  const html = document.documentElement;
  const THEME_KEY = 'theme';
  const SKILLS_STORE_KEY = 'skillsData';
  const CART_KEY = 'cart';

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = saved ? saved === 'dark' : prefersDark;
    html.classList.toggle('dark', shouldBeDark);
  }

  function toggleTheme() {
    const isDark = html.classList.contains('dark');
    html.classList.toggle('dark', !isDark);
    localStorage.setItem(THEME_KEY, !isDark ? 'dark' : 'light');
  }

  function setupMobileMenu() {
    const btn = document.querySelector('[data-mobile-toggle]');
    const menu = document.querySelector('[data-mobile-menu]');
    if (!btn || !menu) return;
    btn.addEventListener('click', ()=> menu.classList.toggle('hidden'));
  }

  function updateCartBadge() {
    const badge = document.querySelector('[data-cart-count]');
    if (!badge) return;
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    const count = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
  }

  async function fetchSkillsBase() {
    try {
      const res = await fetch('assets/data/skills.json');
      if (!res.ok) throw new Error('Failed to load skills.json');
      const json = await res.json();
      return json;
    } catch (e) {
      console.error(e);
      return [];
    }
  }

  async function getSkillsData() {
    const base = await fetchSkillsBase();
    const overridden = JSON.parse(localStorage.getItem(SKILLS_STORE_KEY) || 'null');
    return Array.isArray(overridden) ? overridden : base;
  }

  function currency(amount) {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);
  }

  function mountFeatured(selector = '#featured-skills') {
    const container = document.querySelector(selector);
    if (!container) return;
    getSkillsData().then(skills => {
      const featured = skills.filter(s => s.featured).slice(0,8);
      container.innerHTML = featured.map(s => `
        <article class="carousel-item min-w-[260px] max-w-xs bg-white dark:bg-gray-800 rounded-xl shadow-soft overflow-hidden mr-4">
          <img src="${s.image}" alt="${s.title}" class="h-40 w-full object-cover" />
          <div class="p-4">
            <h3 class="font-semibold text-gray-800 dark:text-gray-100 line-clamp-1">${s.title}</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">${s.description}</p>
            <div class="mt-3 flex items-center justify-between">
              <span class="text-indigo-600 dark:text-indigo-400 font-semibold">${currency(s.price)}</span>
              <a href="skill.html?id=${s.id}" class="text-sm px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700">View</a>
            </div>
          </div>
        </article>
      `).join('');
    });
  }

  function bindThemeToggle() {
    const btn = document.querySelector('[data-theme-toggle]');
    if (btn) btn.addEventListener('click', toggleTheme);
  }

  function initTooltips() {
    document.querySelectorAll('[data-tooltip]')
      .forEach(el => {
        el.addEventListener('mouseenter', () => {
          const title = el.getAttribute('data-tooltip');
          if (!title) return;
          const tip = document.createElement('div');
          tip.className = 'absolute z-50 -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded bg-gray-900 text-white text-xs shadow';
          tip.textContent = title;
          el._tip = tip;
          el.style.position = 'relative';
          el.appendChild(tip);
        });
        el.addEventListener('mouseleave', () => {
          if (el._tip) el._tip.remove();
        });
      });
  }

  // Expose helpers globally for other scripts
  window.App = {
    initTheme,
    updateCartBadge,
    getSkillsData,
    currency,
    mountFeatured
  };

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    bindThemeToggle();
    setupMobileMenu();
    updateCartBadge();
    initTooltips();
  });
})();