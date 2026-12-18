'use strict';
(function () {

const { products: fallbackProducts, formatPrice, findProduct } = window.ShopData;
const { addToCart, getFavorites, toggleFavorite } = window.ShopStorage;
const catalogGrid = document.getElementById('catalog-grid');
const catalogCount = document.getElementById('catalog-count');
const catalogEmpty = document.getElementById('catalog-empty');
const searchInput = document.getElementById('catalog-search');
const categorySelect = document.getElementById('catalog-category');
const sortSelect = document.getElementById('catalog-sort');
const priceFromInput = document.getElementById('price-from');
const priceToInput = document.getElementById('price-to');
const resetButton = document.getElementById('catalog-reset');
const productDialog = document.getElementById('product-dialog');
const catalogStatus = document.getElementById('catalog-status');
const filterForm = document.getElementById('catalog-filters');
const state = { search: '', category: 'all', sort: 'default', priceFrom: 0, priceTo: Infinity };
let catalogProducts = fallbackProducts;

function appendTextElement(parent, tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function createProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.dataset.productId = String(product.id);
  appendTextElement(article, 'span', 'product-card__badge', product.badge);
  const image = document.createElement('img');
  image.className = 'product-card__image';
  image.src = product.image;
  image.width = 640;
  image.height = 400;
  image.loading = 'lazy';
  image.alt = product.alt;
  article.append(image);
  appendTextElement(article, 'p', 'product-card__tag', product.categoryLabel);
  appendTextElement(article, 'h3', 'product-card__title', product.title);
  appendTextElement(article, 'p', 'product-card__description', product.description);
  const meta = document.createElement('div');
  meta.className = 'product-card__meta';
  appendTextElement(meta, 'p', 'product-card__price', formatPrice(product.price));
  appendTextElement(meta, 'p', 'product-card__rating', `★ ${product.rating}`);
  article.append(meta);
  const availability = appendTextElement(article, 'p',
    `product-card__availability ${product.isAvailable ? 'is-available' : 'is-unavailable'}`,
    product.isAvailable ? 'В наличии' : 'Временно нет в наличии');
  availability.setAttribute('aria-label', `Статус товара: ${availability.textContent}`);
  const actions = document.createElement('div');
  actions.className = 'product-card__actions';
  const detailsButton = document.createElement('button');
  detailsButton.className = 'button button--secondary';
  detailsButton.type = 'button';
  detailsButton.dataset.action = 'details';
  detailsButton.textContent = 'Подробнее';
  detailsButton.setAttribute('aria-label', `Подробнее: ${product.title}`);
  const cartButton = document.createElement('button');
  cartButton.className = 'button';
  cartButton.type = 'button';
  cartButton.dataset.action = 'cart';
  cartButton.textContent = product.isAvailable ? 'В корзину' : 'Недоступно';
  cartButton.disabled = !product.isAvailable;
  cartButton.setAttribute('aria-label', `Добавить в корзину: ${product.title}`);
  const favoriteButton = document.createElement('button');
  favoriteButton.className = 'icon-button favorite-button';
  favoriteButton.type = 'button';
  favoriteButton.dataset.action = 'favorite';
  const isFavorite = getFavorites().includes(product.id);
  favoriteButton.textContent = isFavorite ? '♥' : '♡';
  favoriteButton.setAttribute('aria-pressed', String(isFavorite));
  favoriteButton.setAttribute('aria-label', `${isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}: ${product.title}`);
  actions.append(detailsButton, cartButton, favoriteButton);
  article.append(actions);
  return article;
}

function getVisibleProducts() {
  const query = state.search.toLocaleLowerCase('ru');
  const filtered = catalogProducts.filter((product) => {
    const matchesSearch = product.title.toLocaleLowerCase('ru').includes(query);
    const matchesCategory = state.category === 'all' || product.category === state.category;
    return matchesSearch && matchesCategory && product.price >= state.priceFrom && product.price <= state.priceTo;
  });
  const sorted = [...filtered];
  if (state.sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  if (state.sort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  if (state.sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
  return sorted;
}

function renderCatalog({ announce = false } = {}) {
  const visibleProducts = getVisibleProducts();
  catalogGrid.replaceChildren(...visibleProducts.map(createProductCard));
  catalogCount.textContent = `Найдено товаров: ${visibleProducts.length}`;
  catalogEmpty.hidden = visibleProducts.length !== 0;
  if (announce) catalogStatus.textContent = `Каталог обновлён. Найдено товаров: ${visibleProducts.length}.`;
}

function updateState() {
  state.search = searchInput.value.trim();
  state.category = categorySelect.value;
  state.sort = sortSelect.value;
  state.priceFrom = Number(priceFromInput.value) || 0;
  state.priceTo = priceToInput.value ? Number(priceToInput.value) : Infinity;
  renderCatalog({ announce: true });
}

function showProductDialog(product) {
  document.getElementById('product-dialog-title').textContent = product.title;
  document.getElementById('product-dialog-description').textContent = product.description;
  document.getElementById('product-dialog-price').textContent = formatPrice(product.price);
  const image = document.getElementById('product-dialog-image');
  image.src = product.image;
  image.alt = product.alt;
  const dialogCartButton = document.getElementById('product-dialog-cart');
  dialogCartButton.dataset.productId = String(product.id);
  dialogCartButton.disabled = !product.isAvailable;
  dialogCartButton.textContent = product.isAvailable ? 'Добавить в корзину' : 'Нет в наличии';
  productDialog.showModal();
}

[searchInput, priceFromInput, priceToInput].forEach((input) => input.addEventListener('input', updateState));
[categorySelect, sortSelect].forEach((select) => select.addEventListener('change', updateState));
filterForm.addEventListener('submit', (event) => event.preventDefault());
resetButton.addEventListener('click', () => {
  searchInput.value = '';
  categorySelect.value = 'all';
  sortSelect.value = 'default';
  priceFromInput.value = '';
  priceToInput.value = '';
  updateState();
  searchInput.focus();
});

catalogGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  const card = event.target.closest('[data-product-id]');
  if (!button || !card) return;
  const product = findProduct(card.dataset.productId);
  if (!product) return;
  if (button.dataset.action === 'details') showProductDialog(product);
  if (button.dataset.action === 'cart') {
    addToCart(product.id);
    catalogStatus.textContent = `${product.title} добавлен в корзину.`;
    button.textContent = 'Добавлено';
    window.setTimeout(() => { button.textContent = 'В корзину'; }, 1200);
  }
  if (button.dataset.action === 'favorite') {
    const isFavorite = toggleFavorite(product.id);
    button.textContent = isFavorite ? '♥' : '♡';
    button.setAttribute('aria-pressed', String(isFavorite));
    button.setAttribute('aria-label', `${isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}: ${product.title}`);
    catalogStatus.textContent = `${product.title}: ${isFavorite ? 'добавлен в избранное' : 'удалён из избранного'}.`;
  }
});

document.getElementById('product-dialog-close').addEventListener('click', () => productDialog.close());
document.getElementById('product-dialog-cart').addEventListener('click', (event) => {
  const product = findProduct(event.currentTarget.dataset.productId);
  if (!product) return;
  addToCart(product.id);
  productDialog.close();
  catalogStatus.textContent = `${product.title} добавлен в корзину.`;
});
productDialog.addEventListener('click', (event) => {
  const rect = productDialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right ||
    event.clientY < rect.top || event.clientY > rect.bottom;
  if (event.target === productDialog && outside) productDialog.close();
});

async function loadCatalogData() {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const loadedProducts = await response.json();
    if (!Array.isArray(loadedProducts) || loadedProducts.length < 8) throw new Error('Некорректный массив товаров');
    catalogProducts = loadedProducts;
    renderCatalog();
  } catch (error) {
    console.info('Используется резервный массив из data.js:', error.message);
  }
}

renderCatalog();
loadCatalogData();
})();
