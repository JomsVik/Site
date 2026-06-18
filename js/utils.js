// utils.js — Хранилище данных и вспомогательные функции
"use strict";

var Storage = {
  set: function (key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  get: function (key) {
    var data = localStorage.getItem(key);
    try {
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },
  remove: function (key) {
    localStorage.removeItem(key);
  }
};

var AppState = {
  currentUser: null,
  cart: [],
  favorites: [],
  bonuses: 0,
  theme: 'light',

  load: function () {
    this.currentUser = Storage.get('currentUser');
    this.cart = Storage.get('cart') || [];
    this.favorites = Storage.get('favorites') || [];
    this.bonuses = parseInt(Storage.get('bonuses')) || 0;
    this.theme = Storage.get('theme') || 'light';
  },

  save: function () {
    Storage.set('currentUser', this.currentUser);
    Storage.set('cart', this.cart);
    Storage.set('favorites', this.favorites);
    Storage.set('bonuses', this.bonuses);
    Storage.set('theme', this.theme);
  },

  logout: function () {
    this.currentUser = null;
    Storage.remove('currentUser');
  },

  isLoggedIn: function () {
    return this.currentUser !== null && this.currentUser !== undefined;
  }
};

function formatPrice(price) {
  if (isNaN(price) || price === null || price === undefined) {
    return '0 ₽';
  }
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
}

function formatDate(dateStr) {
  var date = new Date(dateStr);
  var day = String(date.getDate()).padStart(2, '0');
  var month = String(date.getMonth() + 1).padStart(2, '0');
  var year = date.getFullYear();
  return day + '.' + month + '.' + year;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getCurrentDate() {
  return new Date().toISOString();
}

function isValidEmail(email) {
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPassword(password) {
  return password.length >= 6;
}

function getBasePath() {
  var path = window.location.pathname;
  if (path.indexOf('/pages/') !== -1) {
    return '../';
  }
  return '';
}

function fetchProducts() {
  var basePath = getBasePath();
  return fetch(basePath + 'data/products.json').then(function (response) {
    if (!response.ok) {
      throw new Error('Ошибка загрузки товаров');
    }
    return response.json();
  });
}

function showNotification(message) {
  var existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
  }

  var notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(function () {
    notification.classList.add('show');
  }, 10);

  setTimeout(function () {
    notification.classList.remove('show');
    setTimeout(function () {
      notification.remove();
    }, 300);
  }, 2000);
}

AppState.load();