/* Cart utilities */
(function(){
  const CART_KEY = 'cart';

  function getCart(){
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  }

  function setCart(items){
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    if (window.App) window.App.updateCartBadge();
  }

  async function addToCart(skillId, quantity = 1){
    const cart = getCart();
    const existing = cart.find(i => i.id === skillId);
    if (existing) existing.quantity += quantity; else cart.push({ id: skillId, quantity });
    setCart(cart);
  }

  function removeFromCart(skillId){
    setCart(getCart().filter(i => i.id !== skillId));
  }

  function clearCart(){ setCart([]); }

  async function renderCart(selector = '#cart-items', totalsSelector = '#cart-totals'){
    const container = document.querySelector(selector);
    const totals = document.querySelector(totalsSelector);
    if (!container) return;
    const cart = getCart();
    const skills = await window.App.getSkillsData();
    let subtotal = 0;
    container.innerHTML = cart.map(item => {
      const s = skills.find(x => x.id === item.id);
      if (!s) return '';
      const price = s.price * item.quantity;
      subtotal += price;
      return `
      <div class="flex items-center gap-4 py-4 border-b border-gray-200 dark:border-gray-700">
        <img class="w-20 h-20 rounded object-cover" src="${s.image}" alt="${s.title}" />
        <div class="flex-1">
          <h4 class="font-semibold text-gray-800 dark:text-gray-100">${s.title}</h4>
          <p class="text-sm text-gray-500 dark:text-gray-400">Qty: ${item.quantity}</p>
        </div>
        <div class="text-right">
          <div class="font-semibold text-gray-800 dark:text-gray-100">${window.App.currency(price)}</div>
          <button class="mt-2 text-red-600 hover:underline" data-remove="${s.id}">Remove</button>
        </div>
      </div>`;
    }).join('');

    if (totals) {
      totals.innerHTML = `
        <div class="flex justify-between py-2">
          <span class="text-gray-600 dark:text-gray-300">Subtotal</span>
          <span class="font-semibold">${window.App.currency(subtotal)}</span>
        </div>
        <div class="flex justify-between py-2">
          <span class="text-gray-600 dark:text-gray-300">Tax (5%)</span>
          <span class="font-semibold">${window.App.currency(subtotal*0.05)}</span>
        </div>
        <div class="flex justify-between py-2 border-t border-gray-200 dark:border-gray-700 mt-2">
          <span class="text-gray-800 dark:text-gray-100 font-semibold">Total</span>
          <span class="font-bold text-indigo-600">${window.App.currency(subtotal*1.05)}</span>
        </div>`;
    }

    // bind removal
    container.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        removeFromCart(btn.getAttribute('data-remove'));
        renderCart(selector, totalsSelector);
      });
    });
  }

  window.Cart = { getCart, addToCart, removeFromCart, clearCart, renderCart };
})();