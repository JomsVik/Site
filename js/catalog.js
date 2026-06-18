// catalog.js — Модуль каталога товаров
"use strict";

var allProducts = [];
var filteredProducts = [];
var currentPage = 1;
var productsPerPage = 6;

var currentFilters = {
  category: 'all',
  minPrice: 0,
  maxPrice: Infinity,
  discountOnly: false,
  inStockOnly: false,
  producer: 'all',
  sortBy: 'default'
};

function loadProducts() {
  fetchProducts().then(function (products) {
    allProducts = products;
    filteredProducts = allProducts.slice();
    renderCatalog();
    initCatalogEvents();
  }).catch(function (error) {
    console.error('Ошибка загрузки товаров:', error);
    var catalogContainer = document.getElementById('catalog-container');
    if (catalogContainer) {
      catalogContainer.innerHTML = '<p class="no-products">Ошибка загрузки товаров.</p>';
    }
  });
}

function applyFilters() {
  filteredProducts = allProducts.filter(function (product) {
    if (currentFilters.category !== 'all' && product.category !== currentFilters.category) return false;
    if (product.price < currentFilters.minPrice) return false;
    if (currentFilters.maxPrice !== Infinity && product.price > currentFilters.maxPrice) return false;
    if (currentFilters.discountOnly && !product.discount) return false;
    if (currentFilters.inStockOnly && !product.inStock) return false;
    if (currentFilters.producer !== 'all' && product.producer !== currentFilters.producer) return false;
    return true;
  });

  applySorting();
  currentPage = 1;
  renderCatalog();
}

function applySorting() {
  switch (currentFilters.sortBy) {
    case 'price-asc':
      filteredProducts.sort(function (a, b) { return a.price - b.price; });
      break;
    case 'price-desc':
      filteredProducts.sort(function (a, b) { return b.price - a.price; });
      break;
    case 'rating':
      filteredProducts.sort(function (a, b) { return b.rating - a.rating; });
      break;
    case 'name-asc':
      filteredProducts.sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
      break;
    case 'name-desc':
      filteredProducts.sort(function (a, b) { return b.name.localeCompare(a.name, 'ru'); });
      break;
  }
}

function searchProducts(query) {
  if (!query || query.trim() === '') {
    filteredProducts = allProducts.slice();
  } else {
    var searchTerm = query.toLowerCase().trim();
    filteredProducts = allProducts.filter(function (product) {
      return product.name.toLowerCase().indexOf(searchTerm) !== -1 ||
             product.description.toLowerCase().indexOf(searchTerm) !== -1;
    });
  }
  currentPage = 1;
  renderCatalog();
}

function createProductCard(product) {
  var inFavorites = AppState.favorites.indexOf(product.id) !== -1;
  var inCart = AppState.cart.some(function (item) { return item.id === product.id; });
  var basePath = getBasePath();

  var imagePath = product.image;
  if (imagePath.indexOf('images/') === 0 && basePath !== '') {
    imagePath = basePath + imagePath;
  }

  var html = '';
  html += '<div class="product-card" data-id="' + product.id + '">';
  html += '<div class="product-image">';
  html += '<a href="' + basePath + 'pages/product.html?id=' + product.id + '">';
  html += '<img src="' + imagePath + '" alt="' + product.name + '" onerror="this.src=\'' + basePath + 'images/placeholder.jpg\'">';
  html += '</a>';
  if (product.discount) html += '<span class="discount-badge">Скидка</span>';
  html += '</div>';

  html += '<div class="product-info">';
  html += '<span class="product-category">' + getCategoryName(product.category) + '</span>';
  html += '<h3 class="product-name"><a href="' + basePath + 'pages/product.html?id=' + product.id + '">' + product.name + '</a></h3>';
  html += '<div class="product-rating">' + renderStars(product.rating) + '<span class="reviews-count">(' + product.reviewsCount + ')</span></div>';
  html += '<div class="product-price">';
  html += '<span class="current-price">' + formatPrice(product.price) + '</span>';
  if (product.oldPrice) html += '<span class="old-price">' + formatPrice(product.oldPrice) + '</span>';
  html += '</div>';
  html += '<p class="product-weight">' + product.weight + ' ' + product.unit + '</p>';
  html += '<p class="product-producer">' + product.producer + '</p>';
  html += '<div class="product-actions">';
  html += '<button class="btn-favorite' + (inFavorites ? ' active' : '') + '" onclick="toggleFavorite(' + product.id + ')">' + (inFavorites ? '❤' : '🤍') + '</button>';
  html += '<button class="btn-cart" onclick="addToCart(' + product.id + ')"' + (product.inStock ? '' : ' disabled') + '>';
  html += product.inStock ? (inCart ? '✓ В корзине' : '🛒 В корзину') : 'Нет в наличии';
  html += '</button>';
  html += '</div>';
  html += '</div>';
  html += '</div>';

  return html;
}

function renderStars(rating) {
  var fullStars = Math.floor(rating);
  var halfStar = rating % 1 >= 0.5;
  var emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
  var starsHTML = '';
  for (var i = 0; i < fullStars; i++) starsHTML += '★';
  if (halfStar) starsHTML += '☆';
  for (var j = 0; j < emptyStars; j++) starsHTML += '☆';
  return '<span class="stars">' + starsHTML + '</span>';
}

function getCategoryName(category) {
  var categories = {
    'milk': 'Молочные продукты',
    'bread': 'Хлебобулочные',
    'drinks': 'Напитки',
    'vegetables': 'Овощи',
    'fruits': 'Фрукты',
    'meat': 'Мясо'
  };
  return categories[category] || category;
}

function renderCatalog() {
  var catalogContainer = document.getElementById('catalog-container');
  var paginationContainer = document.getElementById('pagination');
  if (!catalogContainer) return;

  var startIndex = (currentPage - 1) * productsPerPage;
  var endIndex = startIndex + productsPerPage;
  var pageProducts = filteredProducts.slice(startIndex, endIndex);

  if (pageProducts.length === 0) {
    catalogContainer.innerHTML = '<p class="no-products">Товары не найдены.</p>';
  } else {
    var html = '';
    pageProducts.forEach(function (product) {
      html += createProductCard(product);
    });
    catalogContainer.innerHTML = html;
  }

  if (paginationContainer) renderPagination(paginationContainer);
  updateProductsCount();
}

function renderPagination(container) {
  var totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  if (totalPages <= 1) { container.innerHTML = ''; return; }

  var html = '';
  html += '<button class="page-btn" onclick="goToPage(' + (currentPage - 1) + ')"' + (currentPage === 1 ? ' disabled' : '') + '>← Назад</button>';

  for (var i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      html += '<button class="page-btn active">' + i + '</button>';
    } else if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      html += '<button class="page-btn" onclick="goToPage(' + i + ')">' + i + '</button>';
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      html += '<span class="page-dots">...</span>';
    }
  }

  html += '<button class="page-btn" onclick="goToPage(' + (currentPage + 1) + ')"' + (currentPage === totalPages ? ' disabled' : '') + '>Вперёд →</button>';
  container.innerHTML = html;
}

function goToPage(page) {
  var totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderCatalog();
  document.getElementById('catalog-container').scrollIntoView({ behavior: 'smooth' });
}

function updateProductsCount() {
  var el = document.getElementById('products-count');
  if (el) el.textContent = 'Найдено товаров: ' + filteredProducts.length;
}

function addToCart(productId) {
  var existingItem = AppState.cart.find(function (item) { return item.id === productId; });
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    AppState.cart.push({ id: productId, quantity: 1 });
  }
  AppState.save();
  updateCartCount();
  renderCatalog();
  if (typeof renderCart === 'function') renderCart();
  showNotification('Товар добавлен в корзину');
}

function toggleFavorite(productId) {
  var index = AppState.favorites.indexOf(productId);
  if (index === -1) {
    AppState.favorites.push(productId);
    showNotification('Добавлено в избранное');
  } else {
    AppState.favorites.splice(index, 1);
    showNotification('Удалено из избранного');
  }
  AppState.save();
  renderCatalog();
  if (typeof renderFavorites === 'function') renderFavorites();
}

function initCatalogEvents() {
  var searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.addEventListener('input', function () { searchProducts(this.value); });

  var filterCategory = document.getElementById('filter-category');
  if (filterCategory) filterCategory.addEventListener('change', function () { currentFilters.category = this.value; applyFilters(); });

  var filterMinPrice = document.getElementById('filter-min-price');
  if (filterMinPrice) filterMinPrice.addEventListener('change', function () { currentFilters.minPrice = parseInt(this.value) || 0; applyFilters(); });

  var filterMaxPrice = document.getElementById('filter-max-price');
  if (filterMaxPrice) filterMaxPrice.addEventListener('change', function () { currentFilters.maxPrice = parseInt(this.value) || Infinity; applyFilters(); });

  var filterDiscount = document.getElementById('filter-discount');
  if (filterDiscount) filterDiscount.addEventListener('change', function () { currentFilters.discountOnly = this.checked; applyFilters(); });

  var filterInStock = document.getElementById('filter-in-stock');
  if (filterInStock) filterInStock.addEventListener('change', function () { currentFilters.inStockOnly = this.checked; applyFilters(); });

  var filterProducer = document.getElementById('filter-producer');
  if (filterProducer) filterProducer.addEventListener('change', function () { currentFilters.producer = this.value; applyFilters(); });

  var filterSort = document.getElementById('filter-sort');
  if (filterSort) filterSort.addEventListener('change', function () { currentFilters.sortBy = this.value; applyFilters(); });

  var resetBtn = document.getElementById('btn-reset-filters');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
}

function resetFilters() {
  currentFilters.category = 'all';
  currentFilters.minPrice = 0;
  currentFilters.maxPrice = Infinity;
  currentFilters.discountOnly = false;
  currentFilters.inStockOnly = false;
  currentFilters.producer = 'all';
  currentFilters.sortBy = 'default';

  document.getElementById('filter-category').value = 'all';
  document.getElementById('filter-min-price').value = '';
  document.getElementById('filter-max-price').value = '';
  document.getElementById('filter-discount').checked = false;
  document.getElementById('filter-in-stock').checked = false;
  document.getElementById('filter-producer').value = 'all';
  document.getElementById('filter-sort').value = 'default';
  document.getElementById('search-input').value = '';

  applyFilters();
}

document.addEventListener('DOMContentLoaded', function () {
  loadProducts();
});