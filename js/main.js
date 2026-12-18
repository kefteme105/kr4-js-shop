'use strict';
(function () {

const { getCartCount, getFavorites, getTheme, setTheme } = window.ShopStorage;

function updateHeaderCounters() {
  document.querySelectorAll('[data-cart-count]').forEach((counter) => {
    counter.textContent = String(getCartCount());
  });
  document.querySelectorAll('[data-favorites-count]').forEach((counter) => {
    counter.textContent = String(getFavorites().length);
  });
}

function addHeaderActions() {
  document.querySelectorAll('.site-nav__list').forEach((list) => {
    if (list.querySelector('[data-common-navigation]')) return;
    const cartItem = document.createElement('li');
    cartItem.className = 'site-nav__item';
    cartItem.dataset.commonNavigation = 'cart';
    const cartLink = document.createElement('a');
    cartLink.className = 'site-nav__link site-nav__link--cart';
    cartLink.href = 'cart.html';
    cartLink.append('Корзина ');
    const count = document.createElement('span');
    count.className = 'nav-count';
    count.dataset.cartCount = '';
    count.setAttribute('aria-label', 'товаров в корзине');
    cartLink.append(count);
    cartItem.append(cartLink);
    const themeItem = document.createElement('li');
    themeItem.className = 'site-nav__item';
    themeItem.dataset.commonNavigation = 'theme';
    const themeButton = document.createElement('button');
    themeButton.className = 'theme-toggle';
    themeButton.type = 'button';
    themeButton.dataset.themeToggle = '';
    themeItem.append(themeButton);
    list.append(cartItem, themeItem);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark-theme', theme === 'dark');
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    const isDark = theme === 'dark';
    button.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    button.setAttribute('aria-pressed', String(isDark));
  });
}

addHeaderActions();
applyTheme(getTheme());
updateHeaderCounters();
document.addEventListener('shop:storage-changed', updateHeaderCounters);
document.addEventListener('click', (event) => {
  const themeButton = event.target.closest('[data-theme-toggle]');
  if (!themeButton) return;
  const nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
  applyTheme(nextTheme);
});

const orderDialog = document.getElementById('order-dialog');
const successMessage = document.getElementById('success-message');
if (orderDialog) {
  document.querySelectorAll('button[data-product]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedProduct = document.getElementById('selected-product');
      if (selectedProduct) selectedProduct.value = button.dataset.product;
      if (successMessage) successMessage.hidden = true;
      orderDialog.showModal();
      document.getElementById('order-name')?.focus();
    });
  });
  ['close-order-dialog', 'cancel-order-dialog'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => orderDialog.close());
  });
  orderDialog.addEventListener('click', (event) => {
    const rect = orderDialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (event.target === orderDialog && outside) orderDialog.close();
  });
}

window.ShopUI = { updateHeaderCounters };
})();
