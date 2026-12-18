'use strict';
(function () {

const CART_KEY = 'shopproject-cart';
const FAVORITES_KEY = 'shopproject-favorites';
const THEME_KEY = 'shopproject-theme';

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn(`Не удалось прочитать ${key}:`, error);
    return [];
  }
}

function notifyStorageChanged() {
  document.dispatchEvent(new CustomEvent('shop:storage-changed'));
}

function getCart() {
  return readArray(CART_KEY).filter((item) =>
    Number.isInteger(item.productId) && Number.isInteger(item.quantity) && item.quantity > 0
  );
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  notifyStorageChanged();
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const item = cart.find((entry) => entry.productId === Number(productId));
  if (item) item.quantity += quantity;
  else cart.push({ productId: Number(productId), quantity });
  saveCart(cart);
}

function updateCartItem(productId, quantity) {
  const cart = getCart();
  const item = cart.find((entry) => entry.productId === Number(productId));
  if (!item) return;
  item.quantity = Math.max(0, Number(quantity) || 0);
  saveCart(cart.filter((entry) => entry.quantity > 0));
}

function removeFromCart(productId) {
  saveCart(getCart().filter((entry) => entry.productId !== Number(productId)));
}

function clearCart() {
  saveCart([]);
}

function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

function getFavorites() {
  return readArray(FAVORITES_KEY).map(Number);
}

function toggleFavorite(productId) {
  const id = Number(productId);
  const favorites = getFavorites();
  const next = favorites.includes(id)
    ? favorites.filter((favoriteId) => favoriteId !== id)
    : [...favorites, id];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  notifyStorageChanged();
  return next.includes(id);
}

function getTheme() {
  return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
}

window.ShopStorage = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount,
  getFavorites,
  toggleFavorite,
  getTheme,
  setTheme
};
})();
