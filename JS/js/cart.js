// cart.js — Модуль корзины, расчёта стоимости и оформления заказа
"use strict";

// Отображение корзины на странице cart.html
async function renderCart() {
  const cartContainer = document.getElementById('cart-items');
  const emptyCartMessage = document.getElementById('empty-cart');
  const cartSummary = document.getElementById('cart-summary');

  if (!cartContainer) return;

  if (AppState.cart.length === 0) {
    cartContainer.innerHTML = '';
    if (emptyCartMessage) emptyCartMessage.style.display = 'block';
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }

  if (emptyCartMessage) emptyCartMessage.style.display = 'none';
  if (cartSummary) cartSummary.style.display = 'block';

  try {
    const basePath = getBasePath();
    const response = await fetch(basePath + 'data/products.json');
    const products = await response.json();
    
    // Сохраняем товары в глобальную переменную для использования в других функциях
    window.cartProducts = products;

    let cartHTML = '';

    AppState.cart.forEach(cartItem => {
      const product = products.find(p => p.id === cartItem.id);
      if (!product) return;

      const itemTotal = product.price * cartItem.quantity;

      cartHTML += `
        <div class="cart-item" data-id="${product.id}">
          <div class="cart-item-image">
            <img src="${basePath}${product.image}" alt="${product.name}" onerror="this.src='${basePath}images/placeholder.jpg'">
          </div>
          <div class="cart-item-info">
            <h3>${product.name}</h3>
            <p class="cart-item-price">${formatPrice(product.price)} / шт.</p>
          </div>
          <div class="cart-item-quantity">
            <button class="qty-btn" onclick="changeQuantity(${product.id}, -1)" ${cartItem.quantity <= 1 ? 'disabled' : ''}>−</button>
            <span class="qty-value">${cartItem.quantity}</span>
            <button class="qty-btn" onclick="changeQuantity(${product.id}, 1)">+</button>
          </div>
          <div class="cart-item-total">
            <span>${formatPrice(itemTotal)}</span>
          </div>
          <button class="cart-item-remove" onclick="removeFromCart(${product.id})" title="Удалить товар">
            ✕
          </button>
        </div>
      `;
    });

    cartContainer.innerHTML = cartHTML;
    updateCartSummary(products);
  } catch (error) {
    console.error('Ошибка загрузки товаров для корзины:', error);
  }
}

// Изменение количества товара в корзине
function changeQuantity(productId, delta) {
  const cartItem = AppState.cart.find(item => item.id === productId);
  if (!cartItem) return;

  cartItem.quantity += delta;

  if (cartItem.quantity <= 0) {
    AppState.cart = AppState.cart.filter(item => item.id !== productId);
  }

  AppState.save();
  updateCartCount();
  renderCart();
}

// Удаление товара из корзины
function removeFromCart(productId) {
  AppState.cart = AppState.cart.filter(item => item.id !== productId);
  AppState.save();
  updateCartCount();
  renderCart();
  showNotification('Товар удалён из корзины');
}

// Полная очистка корзины
function clearCart() {
  if (confirm('Вы уверены, что хотите очистить корзину?')) {
    AppState.cart = [];
    AppState.save();
    updateCartCount();
    renderCart();
    showNotification('Корзина очищена');
  }
}

// Обновление сводки корзины
function updateCartSummary(products) {
  const subtotalElement = document.getElementById('subtotal');
  const discountElement = document.getElementById('discount');
  const bonusesElement = document.getElementById('bonuses-applied');
  const totalElement = document.getElementById('total');
  const bonusesAvailableElement = document.getElementById('bonuses-available');
  const applyBonusesBtn = document.getElementById('apply-bonuses-btn');

  if (!subtotalElement || !totalElement) return;

  // Расчёт промежуточной суммы
  let subtotal = 0;
  AppState.cart.forEach(cartItem => {
    const product = products.find(p => p.id === cartItem.id);
    if (product) {
      subtotal += product.price * cartItem.quantity;
    }
  });

  // Скидка 10% при заказе от 1000 ₽
  let discount = 0;
  if (subtotal >= 1000) {
    discount = Math.round(subtotal * 0.1);
  }

  // Применённые бонусы
  const bonusesApplied = Storage.get('bonusesApplied') || 0;

  // Итоговая сумма
  const total = subtotal - discount - bonusesApplied;

  // Отображаем
  subtotalElement.textContent = formatPrice(subtotal);
  if (discountElement) {
    discountElement.textContent = discount > 0 ? `−${formatPrice(discount)}` : '0 ₽';
  }
  if (bonusesElement) {
    bonusesElement.textContent = bonusesApplied > 0 ? `−${formatPrice(bonusesApplied)}` : '0 ₽';
  }
  totalElement.textContent = formatPrice(total > 0 ? total : 0);

  // Доступные бонусы
  if (bonusesAvailableElement) {
    bonusesAvailableElement.textContent = AppState.bonuses;
  }

  // Обновляем текст кнопки бонусов
  if (applyBonusesBtn) {
    if (bonusesApplied > 0) {
      applyBonusesBtn.textContent = '❌ Отменить бонусы';
      applyBonusesBtn.classList.add('active');
    } else {
      applyBonusesBtn.textContent = '💰 Применить бонусы';
      applyBonusesBtn.classList.remove('active');
    }
  }

  // Сохраняем итоговую сумму
  Storage.set('cartTotal', total > 0 ? total : 0);
}

// Применение бонусов к заказу
function applyBonuses() {
  const bonusesAlreadyApplied = Storage.get('bonusesApplied') || 0;

  // Если бонусы уже применены — отменяем
  if (bonusesAlreadyApplied > 0) {
    Storage.remove('bonusesApplied');
    showNotification('Бонусы отменены');
    renderCart();
    return;
  }

  // Если бонусов нет
  if (AppState.bonuses <= 0) {
    showNotification('У вас нет доступных бонусов. Сыграйте в игру в личном кабинете!');
    return;
  }

  // Если корзина пуста
  if (AppState.cart.length === 0) {
    showNotification('Корзина пуста');
    return;
  }

  // Используем уже загруженные товары
  const products = window.cartProducts;
  if (!products) {
    showNotification('Ошибка загрузки данных. Обновите страницу.');
    return;
  }

  // Считаем сумму корзины
  const subtotal = AppState.cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  if (subtotal <= 0) {
    showNotification('Сумма заказа слишком мала для применения бонусов');
    return;
  }

  // Максимум можно списать 50% от суммы заказа бонусами, но не больше 100 за раз
  const maxByPercent = Math.floor(subtotal * 0.5);
  const bonusesToApply = Math.min(AppState.bonuses, maxByPercent, 100);

  if (bonusesToApply <= 0) {
    showNotification('Сумма заказа слишком мала для применения бонусов');
    return;
  }

  // Применяем бонусы
  Storage.set('bonusesApplied', bonusesToApply);
  showNotification(`Применено ${bonusesToApply} бонусов! Скидка: ${formatPrice(bonusesToApply)}`);
  renderCart();
}

// Оформление заказа
function checkout() {
  if (!AppState.isLoggedIn()) {
    showNotification('Для оформления заказа необходимо авторизоваться');
    setTimeout(() => {
      window.location.href = getBasePath() + 'pages/auth.html';
    }, 1500);
    return;
  }

  if (AppState.cart.length === 0) {
    showNotification('Корзина пуста');
    return;
  }

  const products = window.cartProducts;
  if (!products) {
    showNotification('Ошибка. Обновите страницу.');
    return;
  }

  // Формируем заказ
  const orderItems = AppState.cart.map(cartItem => {
    const product = products.find(p => p.id === cartItem.id);
    return {
      productId: cartItem.id,
      name: product ? product.name : 'Неизвестный товар',
      price: product ? product.price : 0,
      quantity: cartItem.quantity
    };
  });

  const totalAmount = Storage.get('cartTotal') || 0;
  const bonusesUsed = Storage.get('bonusesApplied') || 0;

  const order = {
    id: generateId(),
    date: getCurrentDate(),
    items: orderItems,
    total: totalAmount,
    bonusesUsed: bonusesUsed,
    status: 'Оформлен'
  };

  // Сохраняем заказ в историю пользователя
  const users = Storage.get('users') || [];
  const userIndex = users.findIndex(u => u.id === AppState.currentUser.id);

  if (userIndex !== -1) {
    if (!users[userIndex].orders) users[userIndex].orders = [];
    users[userIndex].orders.unshift(order);
    Storage.set('users', users);
    AppState.currentUser = users[userIndex];
    AppState.save();
  }

  // Списываем использованные бонусы
  if (bonusesUsed > 0) {
    AppState.bonuses -= bonusesUsed;
    Storage.remove('bonusesApplied');
    AppState.save();
  }

  // Очищаем корзину
  AppState.cart = [];
  AppState.save();
  updateCartCount();
  renderCart();

  // Уведомление
  showNotification(`Заказ №${order.id.slice(-6)} оформлен!`);
  setTimeout(() => {
    alert(`✅ Заказ успешно оформлен!\n\n📦 Номер: ${order.id.slice(-6)}\n💰 Сумма: ${formatPrice(totalAmount)}\n🎁 Использовано бонусов: ${bonusesUsed}\n📋 Статус: ${order.status}`);
  }, 500);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateCartCount();
});