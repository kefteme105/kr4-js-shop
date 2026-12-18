'use strict';
(function () {

const { findProduct, formatPrice } = window.ShopData;
const { getCart, updateCartItem, removeFromCart, clearCart } = window.ShopStorage;
const cartList = document.getElementById('cart-list');
const cartEmpty = document.getElementById('cart-empty');
const cartSummary = document.getElementById('cart-summary');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartDiscount = document.getElementById('cart-discount');
const cartTotal = document.getElementById('cart-total');
const cartStatus = document.getElementById('cart-status');
const promoForm = document.getElementById('promo-form');
const promoInput = document.getElementById('promo-code');
const promoMessage = document.getElementById('promo-message');
let promoApplied = false;

function calculateTotals() {
  const subtotal = getCart().reduce((total, item) => {
    const product = findProduct(item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, discount, total: subtotal - discount };
}

function createCartItem(item) {
  const product = findProduct(item.productId);
  if (!product) return null;
  const article = document.createElement('article');
  article.className = 'cart-item';
  article.dataset.productId = String(product.id);
  const image = document.createElement('img');
  image.className = 'cart-item__image';
  image.src = product.image;
  image.alt = '';
  image.width = 160;
  image.height = 100;
  const info = document.createElement('div');
  info.className = 'cart-item__info';
  const title = document.createElement('h2');
  title.className = 'cart-item__title';
  title.textContent = product.title;
  const unitPrice = document.createElement('p');
  unitPrice.className = 'cart-item__price';
  unitPrice.textContent = `${formatPrice(product.price)} за единицу`;
  info.append(title, unitPrice);
  const quantityGroup = document.createElement('div');
  quantityGroup.className = 'cart-item__quantity';
  const label = document.createElement('label');
  label.htmlFor = `quantity-${product.id}`;
  label.textContent = 'Количество';
  const input = document.createElement('input');
  input.id = `quantity-${product.id}`;
  input.className = 'order-form__input';
  input.type = 'number';
  input.min = '1';
  input.max = '20';
  input.value = String(item.quantity);
  input.dataset.action = 'quantity';
  quantityGroup.append(label, input);
  const lineTotal = document.createElement('strong');
  lineTotal.className = 'cart-item__total';
  lineTotal.textContent = formatPrice(product.price * item.quantity);
  const removeButton = document.createElement('button');
  removeButton.className = 'button button--secondary';
  removeButton.type = 'button';
  removeButton.dataset.action = 'remove';
  removeButton.textContent = 'Удалить';
  removeButton.setAttribute('aria-label', `Удалить из корзины: ${product.title}`);
  article.append(image, info, quantityGroup, lineTotal, removeButton);
  return article;
}

function renderCart() {
  const items = getCart();
  cartList.replaceChildren(...items.map(createCartItem).filter(Boolean));
  cartEmpty.hidden = items.length !== 0;
  cartSummary.hidden = items.length === 0;
  const totals = calculateTotals();
  cartSubtotal.textContent = formatPrice(totals.subtotal);
  cartDiscount.textContent = `− ${formatPrice(totals.discount)}`;
  cartTotal.textContent = formatPrice(totals.total);
}

cartList.addEventListener('change', (event) => {
  if (event.target.dataset.action !== 'quantity') return;
  const item = event.target.closest('[data-product-id]');
  const quantity = Math.min(20, Math.max(1, Number(event.target.value) || 1));
  updateCartItem(item.dataset.productId, quantity);
  cartStatus.textContent = 'Количество и сумма заказа обновлены.';
  renderCart();
});
cartList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="remove"]');
  if (!button) return;
  const item = button.closest('[data-product-id]');
  const product = findProduct(item.dataset.productId);
  removeFromCart(item.dataset.productId);
  cartStatus.textContent = `${product?.title || 'Товар'} удалён из корзины.`;
  renderCart();
});
document.getElementById('clear-cart').addEventListener('click', () => {
  clearCart();
  promoApplied = false;
  promoMessage.textContent = '';
  cartStatus.textContent = 'Корзина очищена.';
  renderCart();
});
promoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  promoApplied = promoInput.value.trim().toUpperCase() === 'STUDENT10';
  promoMessage.textContent = promoApplied
    ? 'Промокод применён: скидка 10%.'
    : 'Промокод не найден. Для проверки используйте STUDENT10.';
  renderCart();
});

renderCart();
})();
