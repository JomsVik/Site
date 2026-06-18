// profile.js — Модуль личного кабинета пользователя
"use strict";

function renderProfile() {
  const profileContainer = document.getElementById('profile-container');
  if (!profileContainer) return;

  if (!AppState.isLoggedIn()) {
    profileContainer.innerHTML = `
      <div class="profile-login-required">
        <h3>Личный кабинет</h3>
        <p>Для доступа к личному кабинету необходимо авторизоваться.</p>
        <a href="auth.html" class="btn-login-link">Войти / Зарегистрироваться</a>
      </div>
    `;
    return;
  }

  const user = AppState.currentUser;

  profileContainer.innerHTML = `
    <div class="profile-content">
      <!-- Информация о пользователе -->
      <section class="profile-section profile-info">
        <h3>👤 Мои данные</h3>
        <div class="profile-info-display" id="profile-info-display">
          <div class="info-row">
            <span class="info-label">Имя:</span>
            <span class="info-value">${user.name || 'Не указано'}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">${user.email}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Телефон:</span>
            <span class="info-value">${user.phone || 'Не указан'}</span>
          </div>
          <button class="btn-edit-profile" onclick="showEditProfileForm()">✎ Редактировать</button>
        </div>
        
        <div class="profile-edit-form" id="profile-edit-form" style="display: none;">
          <div class="form-group">
            <label for="edit-name">Имя:</label>
            <input type="text" id="edit-name" value="${user.name || ''}" placeholder="Введите ваше имя">
          </div>
          <div class="form-group">
            <label for="edit-phone">Телефон:</label>
            <input type="tel" id="edit-phone" value="${user.phone || ''}" placeholder="+7 (999) 123-45-67">
          </div>
          <div class="form-actions">
            <button class="btn-save" onclick="saveProfile()">Сохранить</button>
            <button class="btn-cancel" onclick="cancelEditProfile()">Отмена</button>
          </div>
        </div>
      </section>

      <!-- История заказов -->
      <section class="profile-section profile-orders">
        <h3>📦 Мои заказы</h3>
        <div id="orders-container">
          ${renderOrders(user.orders)}
        </div>
      </section>

      <!-- Избранное -->
      <section class="profile-section profile-favorites">
        <h3>❤ Избранные товары</h3>
        <div id="favorites-container" class="favorites-container">
          <!-- Отрисовывается модулем favorites.js -->
        </div>
        <div id="empty-favorites" style="display: none;">
          <p>У вас пока нет избранных товаров.</p>
          <a href="../index.html">Перейти в каталог</a>
        </div>
      </section>

      <!-- Бонусы и игра -->
      <section class="profile-section profile-bonuses">
        <h3>💰 Бонусы и игра</h3>
        <div class="bonuses-info">
          <p>Доступно бонусов: <strong>${AppState.bonuses}</strong></p>
          <p>1 бонус = скидка 1 ₽ на заказ</p>
        </div>
        <div id="game-container">
          <!-- Отрисовывается модулем game.js -->
        </div>
      </section>

      <!-- Отзывы пользователя -->
      <section class="profile-section profile-reviews">
        <h3>📝 Мои отзывы</h3>
        <div id="user-reviews-container">
          ${renderUserReviews()}
        </div>
      </section>
    </div>
  `;

  renderFavorites();

  initGame();
}

function renderOrders(orders) {
  if (!orders || orders.length === 0) {
    return '<p class="no-data">У вас пока нет заказов.</p>';
  }

  let ordersHTML = '<div class="orders-list">';

  orders.forEach(order => {
    ordersHTML += `
      <div class="order-card">
        <div class="order-header">
          <span class="order-id">Заказ №${order.id.slice(-6)}</span>
          <span class="order-date">${formatDate(order.date)}</span>
          <span class="order-status ${getStatusClass(order.status)}">${order.status}</span>
        </div>
        <div class="order-items">
          ${order.items.map(item => `
            <div class="order-item">
              <span class="order-item-name">${item.name}</span>
              <span class="order-item-qty">×${item.quantity}</span>
              <span class="order-item-price">${formatPrice(item.price * item.quantity)}</span>
            </div>
          `).join('')}
        </div>
        <div class="order-footer">
          <span class="order-total">Итого: <strong>${formatPrice(order.total)}</strong></span>
          ${order.bonusesUsed > 0 ? `<span class="order-bonuses">(использовано бонусов: ${order.bonusesUsed})</span>` : ''}
        </div>
      </div>
    `;
  });

  ordersHTML += '</div>';
  return ordersHTML;
}


function getStatusClass(status) {
  const statusClasses = {
    'Оформлен': 'status-new',
    'В обработке': 'status-processing',
    'Доставлен': 'status-delivered',
    'Отменён': 'status-cancelled'
  };
  return statusClasses[status] || 'status-new';
}


function renderUserReviews() {
  if (!AppState.isLoggedIn()) return '<p>Войдите, чтобы увидеть свои отзывы.</p>';

  const allReviews = Storage.get('reviews') || [];
  const userReviews = allReviews.filter(r => r.userId === AppState.currentUser.id);

  if (userReviews.length === 0) {
    return '<p class="no-data">Вы ещё не оставили ни одного отзыва.</p>';
  }

  let reviewsHTML = '<div class="user-reviews-list">';

  userReviews.forEach(review => {
  
    const product = allProducts.find(p => p.id === review.productId);
    const productName = product ? product.name : 'Товар удалён';

    reviewsHTML += `
      <div class="user-review-item">
        <div class="user-review-product">${productName}</div>
        <div class="user-review-rating">${renderStarsStatic(review.rating)}</div>
        <div class="user-review-text">${review.text}</div>
        <div class="user-review-date">${formatDate(review.date)}</div>
      </div>
    `;
  });

  reviewsHTML += '</div>';
  return reviewsHTML;
}

function showEditProfileForm() {
  document.getElementById('profile-info-display').style.display = 'none';
  document.getElementById('profile-edit-form').style.display = 'block';
}

function cancelEditProfile() {
  document.getElementById('profile-info-display').style.display = 'block';
  document.getElementById('profile-edit-form').style.display = 'none';
}

function saveProfile() {
  const newName = document.getElementById('edit-name').value.trim();
  const newPhone = document.getElementById('edit-phone').value.trim();

  if (!newName) {
    showNotification('Имя не может быть пустым');
    return;
  }

  const result = updateUserData({
    name: newName,
    phone: newPhone
  });

  if (result.success) {
    showNotification('Данные успешно обновлены');
    renderProfile();
  } else {
    showNotification(result.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
 
  fetch('../data/products.json')
    .then(response => response.json())
    .then(products => {
      window.allProducts = products;
      renderProfile();
    })
    .catch(error => {
      console.error('Ошибка загрузки:', error);
      renderProfile();
    });
});