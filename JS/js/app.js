// app.js — Главный модуль инициализации приложения
"use strict";

document.addEventListener('DOMContentLoaded', function () {
  AppState.load();
  applyTheme();
  applyAccessibilityMode();
  initHeader();
  initMobileMenu();
  updateCartCount();

  var sliderContainer = document.getElementById('promo-slider');
  if (sliderContainer) {
    new Slider('promo-slider');
  }

  var urlParams = new URLSearchParams(window.location.search);
  var searchQuery = urlParams.get('search');
  if (searchQuery && typeof searchProducts === 'function') {
    var searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.value = searchQuery;
    searchProducts(searchQuery);
  }

  // Привязка событий для страниц
  initPageEvents();
});

// ==================== ТЕМЫ ====================

function applyTheme() {
  if (AppState.theme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
}

function toggleTheme() {
  if (AppState.theme === 'light') {
    AppState.theme = 'dark';
    document.body.classList.add('dark-theme');
  } else {
    AppState.theme = 'light';
    document.body.classList.remove('dark-theme');
  }
  AppState.save();
  updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.innerHTML = AppState.theme === 'dark' ? '☀' : '🌙';
  }
}

// ==================== ВЕРСИЯ ДЛЯ СЛАБОВИДЯЩИХ ====================

function applyAccessibilityMode() {
  if (Storage.get('accessibleMode')) {
    document.body.classList.add('accessible-mode');
    var toggle = document.getElementById('accessibility-toggle');
    if (toggle) toggle.classList.add('active');
  }
}

function toggleAccessibility() {
  var body = document.body;
  var toggle = document.getElementById('accessibility-toggle');

  if (body.classList.contains('accessible-mode')) {
    body.classList.remove('accessible-mode');
    if (toggle) toggle.classList.remove('active');
    Storage.remove('accessibleMode');
  } else {
    body.classList.add('accessible-mode');
    if (toggle) toggle.classList.add('active');
    Storage.set('accessibleMode', true);
  }
}

// ==================== ХЕДЕР ====================

function initHeader() {
  var header = document.querySelector('header');
  if (!header) return;

  var user = AppState.currentUser;
  var basePath = getBasePath();
  var isAccessible = Storage.get('accessibleMode');

  var html = '';

  html += '<div class="header-top">';
  html += '<div class="container">';
  html += '<div class="header-inner">';

  // Логотип
  html += '<a href="' + basePath + 'index.html" class="logo">🛒 СуперМаркет</a>';

  // Поиск
  html += '<div class="header-search">';
  html += '<input type="text" id="header-search-input" placeholder="Поиск товаров...">';
  html += '<button id="header-search-btn">🔍</button>';
  html += '</div>';

  // Действия справа
  html += '<div class="header-actions">';

  if (user) {
    html += '<div class="user-menu">';
    html += '<a href="' + basePath + 'pages/profile.html" class="user-greeting">👤 ' + (user.name || user.email) + '</a>';
    html += '<span class="user-bonuses" title="Бонусы">💰 ' + AppState.bonuses + '</span>';
    html += '</div>';
  } else {
    html += '<a href="' + basePath + 'pages/auth.html" class="btn-auth">Войти</a>';
  }

  html += '<a href="' + basePath + 'pages/cart.html" class="cart-link">🛒 <span class="cart-count" style="display: none;">0</span></a>';
  html += '<button class="theme-toggle" id="theme-toggle" title="Переключить тему">' + (AppState.theme === 'dark' ? '☀' : '🌙') + '</button>';
  html += '<button class="accessibility-toggle' + (isAccessible ? ' active' : '') + '" id="accessibility-toggle" title="Версия для слабовидящих">👁</button>';

  html += '</div>'; // header-actions
  html += '</div>'; // header-inner
  html += '</div>'; // container
  html += '</div>'; // header-top

  // Навигация
  html += '<nav class="header-nav">';
  html += '<div class="container">';
  html += '<ul class="nav-list">';
  html += '<li><a href="' + basePath + 'index.html">Главная</a></li>';
  html += '<li><a href="' + basePath + 'index.html#catalog">Каталог</a></li>';
  html += '<li><a href="' + basePath + 'pages/cart.html">Корзина</a></li>';
  html += '<li><a href="' + basePath + 'pages/profile.html">Личный кабинет</a></li>';
  if (user) {
    html += '<li><a href="#" id="logout-link">Выйти</a></li>';
  }
  html += '</ul>';
  html += '</div>';
  html += '</nav>';

  header.innerHTML = html;

  // Обработчики
  var searchInput = document.getElementById('header-search-input');
  var searchBtn = document.getElementById('header-search-btn');
  if (searchInput && searchBtn) {
    searchBtn.addEventListener('click', function () {
      performSearch(searchInput.value);
    });
    searchInput.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') performSearch(searchInput.value);
    });
  }

  var logoutLink = document.getElementById('logout-link');
  if (logoutLink) {
    logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      logoutUser();
    });
  }

  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  var accessibilityToggle = document.getElementById('accessibility-toggle');
  if (accessibilityToggle) accessibilityToggle.addEventListener('click', toggleAccessibility);
}

function performSearch(query) {
  var basePath = getBasePath();
  var path = window.location.pathname;

  if (path.indexOf('/pages/') === -1 && typeof searchProducts === 'function') {
    searchProducts(query);
  } else {
    window.location.href = basePath + 'index.html?search=' + encodeURIComponent(query);
  }
}

function logoutUser() {
  AppState.logout();
  updateCartCount();
  window.location.href = getBasePath() + 'index.html';
}

// ==================== МОБИЛЬНОЕ МЕНЮ ====================

function initMobileMenu() {
  if (document.querySelector('.mobile-menu-btn')) return;

  var headerInner = document.querySelector('.header-inner');
  if (!headerInner) return;

  var menuBtn = document.createElement('button');
  menuBtn.className = 'mobile-menu-btn';
  menuBtn.innerHTML = '☰';
  menuBtn.addEventListener('click', toggleMobileMenu);

  var actions = headerInner.querySelector('.header-actions');
  if (actions) {
    headerInner.insertBefore(menuBtn, actions);
  } else {
    headerInner.appendChild(menuBtn);
  }
}

function toggleMobileMenu() {
  var nav = document.querySelector('.header-nav');
  if (nav) nav.classList.toggle('mobile-open');
}

// ==================== СЧЁТЧИК КОРЗИНЫ ====================

function updateCartCount() {
  var cartCountElements = document.querySelectorAll('.cart-count');
  var totalItems = 0;

  if (AppState.cart && AppState.cart.length > 0) {
    totalItems = AppState.cart.reduce(function (sum, item) {
      return sum + (item.quantity || 0);
    }, 0);
  }

  cartCountElements.forEach(function (el) {
    if (el) {
      el.textContent = totalItems;
      el.style.display = totalItems > 0 ? 'flex' : 'none';
    }
  });
}

// ==================== СОБЫТИЯ СТРАНИЦ ====================

function initPageEvents() {
  // Кнопки корзины
  var applyBonusesBtn = document.getElementById('apply-bonuses-btn');
  if (applyBonusesBtn) {
    applyBonusesBtn.addEventListener('click', function () {
      if (typeof applyBonuses === 'function') applyBonuses();
    });
  }

  var checkoutBtn = document.getElementById('btn-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function () {
      if (typeof checkout === 'function') checkout();
    });
  }

  var clearCartBtn = document.getElementById('btn-clear-cart');
  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', function () {
      if (typeof clearCart === 'function') clearCart();
    });
  }

  // Авторизация
  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      handleLogin();
    });
  }

  var registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      handleRegister();
    });
  }

  var tabLogin = document.getElementById('tab-login');
  var tabRegister = document.getElementById('tab-register');
  if (tabLogin) tabLogin.addEventListener('click', function () { switchAuthTab('login'); });
  if (tabRegister) tabRegister.addEventListener('click', function () { switchAuthTab('register'); });

  // Отзыв
  var submitReviewBtn = document.getElementById('btn-submit-review');
  if (submitReviewBtn) {
    submitReviewBtn.addEventListener('click', function () {
      var productId = getCurrentProductId();
      if (productId && typeof addReview === 'function') addReview(productId);
    });
  }
}

// ==================== АВТОРИЗАЦИЯ ====================

function handleLogin() {
  var email = document.getElementById('login-email').value.trim();
  var password = document.getElementById('login-password').value;
  var msg = document.getElementById('login-message');

  if (!isValidEmail(email)) {
    msg.textContent = 'Введите корректный email';
    msg.className = 'form-message error';
    return;
  }

  var result = loginUser(email, password);

  if (result.success) {
    msg.textContent = result.message;
    msg.className = 'form-message success';
    setTimeout(function () { window.location.href = 'profile.html'; }, 1000);
  } else {
    msg.textContent = result.message;
    msg.className = 'form-message error';
  }
}

function handleRegister() {
  var name = document.getElementById('register-name').value.trim();
  var email = document.getElementById('register-email').value.trim();
  var password = document.getElementById('register-password').value;
  var passwordConfirm = document.getElementById('register-password-confirm').value;
  var msg = document.getElementById('register-message');

  if (!name) { msg.textContent = 'Введите имя'; msg.className = 'form-message error'; return; }
  if (!isValidEmail(email)) { msg.textContent = 'Введите корректный email'; msg.className = 'form-message error'; return; }
  if (!isValidPassword(password)) { msg.textContent = 'Пароль минимум 6 символов'; msg.className = 'form-message error'; return; }
  if (password !== passwordConfirm) { msg.textContent = 'Пароли не совпадают'; msg.className = 'form-message error'; return; }

  var result = registerUser(email, password, name);

  if (result.success) {
    msg.textContent = result.message;
    msg.className = 'form-message success';
    setTimeout(function () { window.location.href = 'profile.html'; }, 1000);
  } else {
    msg.textContent = result.message;
    msg.className = 'form-message error';
  }
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(function (t) { t.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');

  document.querySelectorAll('.auth-form').forEach(function (f) { f.classList.remove('active'); });
  document.getElementById(tab + '-form').classList.add('active');

  var lm = document.getElementById('login-message');
  var rm = document.getElementById('register-message');
  if (lm) { lm.textContent = ''; lm.className = 'form-message'; }
  if (rm) { rm.textContent = ''; rm.className = 'form-message'; }
}

// ==================== КАРТОЧКА ТОВАРА ====================

function getCurrentProductId() {
  var urlParams = new URLSearchParams(window.location.search);
  var id = parseInt(urlParams.get('id'));
  return isNaN(id) ? null : id;
}