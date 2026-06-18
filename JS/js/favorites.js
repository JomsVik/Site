// favorites.js — Модуль избранных товаров
"use strict";

// Отображение избранного на странице profile.html
function renderFavorites() {
  const favoritesContainer = document.getElementById('favorites-container');
  const emptyMessage = document.getElementById('empty-favorites');

  if (!favoritesContainer) return;

  // Если избранное пусто
  if (AppState.favorites.length === 0) {
    favoritesContainer.innerHTML = '';
    if (emptyMessage) emptyMessage.style.display = 'block';
    return;
  }

  // Скрываем сообщение о пустом избранном
  if (emptyMessage) emptyMessage.style.display = 'none';

  // Загружаем товары и отображаем избранные
  fetch('../data/products.json')
    .then(response => response.json())
    .then(products => {
      const favoriteProducts = products.filter(p => AppState.favorites.includes(p.id));

      if (favoriteProducts.length === 0) {
        favoritesContainer.innerHTML = '';
        if (emptyMessage) emptyMessage.style.display = 'block';
        return;
      }

      let favoritesHTML = '<div class="favorites-grid">';

      favoriteProducts.forEach(product => {
        const inCart = AppState.cart.some(item => item.id === product.id);

        favoritesHTML += `
          <div class="favorite-card" data-id="${product.id}">
            <div class="favorite-image">
              <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">
            </div>
            <div class="favorite-info">
              <h3>${product.name}</h3>
              <p class="favorite-price">${formatPrice(product.price)}</p>
              <div class="favorite-actions">
                <button class="btn-move-to-cart" onclick="moveToCart(${product.id})" ${!product.inStock ? 'disabled' : ''}>
                  ${inCart ? '✓ Уже в корзине' : '🛒 В корзину'}
                </button>
                <button class="btn-remove-fav" onclick="removeFromFavorites(${product.id})" title="Удалить из избранного">
                  ✕
                </button>
              </div>
            </div>
          </div>
        `;
      });

      favoritesHTML += '</div>';
      favoritesContainer.innerHTML = favoritesHTML;
    })
    .catch(error => {
      console.error('Ошибка загрузки избранных товаров:', error);
    });
}

// Перенос товара из избранного в корзину
function moveToCart(productId) {
  // Добавляем в корзину
  const existingItem = AppState.cart.find(item => item.id === productId);

  if (!existingItem) {
    AppState.cart.push({ id: productId, quantity: 1 });
  } else {
    existingItem.quantity += 1;
  }

  AppState.save();
  updateCartCount();
  renderFavorites();
  showNotification('Товар добавлен в корзину');
}

// Удаление товара из избранного
function removeFromFavorites(productId) {
  AppState.favorites = AppState.favorites.filter(id => id !== productId);
  AppState.save();
  renderFavorites();
  showNotification('Товар удалён из избранного');
}