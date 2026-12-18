'use strict';
(function () {

const products = [
  {
    id: 1,
    title: 'Набор блокнотов «Фокус»',
    category: 'work',
    categoryLabel: 'Для работы',
    price: 1000,
    isAvailable: true,
    rating: 4.8,
    badge: 'Хит',
    image: 'images/product-1-640.webp',
    alt: 'Набор учебных блокнотов «Фокус»',
    description: 'Три блокнота для конспектов, планов и ежедневных задач.'
  },
  {
    id: 2,
    title: 'Планер «Учебная неделя»',
    category: 'popular',
    categoryLabel: 'Популярное',
    price: 1500,
    isAvailable: true,
    rating: 4.9,
    badge: 'Хит',
    image: 'images/product-2-640.webp',
    alt: 'Настольный планер «Учебная неделя»',
    description: 'Планер с недельными разворотами и трекером учебных целей.'
  },
  {
    id: 3,
    title: 'Набор стикеров «Идея»',
    category: 'new',
    categoryLabel: 'Новинки',
    price: 650,
    isAvailable: true,
    rating: 4.6,
    badge: 'Новинка',
    image: 'images/product-3-640.webp',
    alt: 'Цветные стикеры «Идея»',
    description: 'Цветные стикеры для заметок, закладок и приоритетов.'
  },
  {
    id: 4,
    title: 'Папка-органайзер «Курс»',
    category: 'work',
    categoryLabel: 'Для работы',
    price: 1200,
    isAvailable: true,
    rating: 4.7,
    badge: 'Выбор',
    image: 'images/product-1-640.webp',
    alt: 'Папка-органайзер для учебных материалов',
    description: 'Шесть разделителей и карман для небольших документов.'
  },
  {
    id: 5,
    title: 'Ручки «Чистая линия»',
    category: 'popular',
    categoryLabel: 'Популярное',
    price: 480,
    isAvailable: true,
    rating: 4.5,
    badge: 'Топ',
    image: 'images/product-2-640.webp',
    alt: 'Набор гелевых ручек «Чистая линия»',
    description: 'Пять гелевых ручек с мягким письмом и быстрым высыханием.'
  },
  {
    id: 6,
    title: 'Тетрадь «Практикум»',
    category: 'new',
    categoryLabel: 'Новинки',
    price: 790,
    isAvailable: false,
    rating: 4.4,
    badge: 'Скоро',
    image: 'images/product-3-640.webp',
    alt: 'Тетрадь «Практикум» в твёрдой обложке',
    description: 'Тетрадь в точку с оглавлением и нумерацией страниц.'
  },
  {
    id: 7,
    title: 'Подставка «Рабочее место»',
    category: 'work',
    categoryLabel: 'Для работы',
    price: 2350,
    isAvailable: true,
    rating: 4.9,
    badge: 'Премиум',
    image: 'images/product-1-640.webp',
    alt: 'Настольная подставка «Рабочее место»',
    description: 'Органайзер для канцелярии, телефона и небольших заметок.'
  },
  {
    id: 8,
    title: 'Комплект «Первый семестр»',
    category: 'popular',
    categoryLabel: 'Популярное',
    price: 3200,
    isAvailable: true,
    rating: 5,
    badge: 'Комплект',
    image: 'images/product-2-640.webp',
    alt: 'Комплект канцелярии «Первый семестр»',
    description: 'Блокноты, планер, ручки и стикеры в одном комплекте.'
  },
  {
    id: 9,
    title: 'Карточки «Экзамен»',
    category: 'new',
    categoryLabel: 'Новинки',
    price: 900,
    isAvailable: true,
    rating: 4.7,
    badge: 'Новинка',
    image: 'images/product-3-640.webp',
    alt: 'Карточки для запоминания «Экзамен»',
    description: 'Сто плотных карточек с разделителями для интервального повторения.'
  }
];

function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0
  }).format(value);
}

function findProduct(productId) {
  return products.find((product) => product.id === Number(productId));
}

window.ShopData = { products, formatPrice, findProduct };
})();
