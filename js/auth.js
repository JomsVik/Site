// auth.js — Модуль авторизации, регистрации и выхода
"use strict";

function registerUser(email, password, name) {
  var users = Storage.get('users') || [];

  var userExists = users.find(function (u) {
    return u.email === email;
  });

  if (userExists) {
    return { success: false, message: 'Пользователь с таким email уже зарегистрирован' };
  }

  var newUser = {
    id: generateId(),
    email: email,
    password: password,
    name: name,
    phone: '',
    createdAt: getCurrentDate(),
    orders: [],
    reviews: []
  };

  users.push(newUser);
  Storage.set('users', users);

  AppState.currentUser = newUser;
  AppState.save();

  return { success: true, message: 'Регистрация успешна!' };
}

function loginUser(email, password) {
  var users = Storage.get('users') || [];
  var user = users.find(function (u) {
    return u.email === email;
  });

  if (!user) {
    return { success: false, message: 'Пользователь с таким email не найден' };
  }

  if (user.password !== password) {
    return { success: false, message: 'Неверный пароль' };
  }

  AppState.currentUser = user;
  AppState.save();

  return { success: true, message: 'Вход выполнен!' };
}

function updateUserData(updatedData) {
  var users = Storage.get('users') || [];
  var index = users.findIndex(function (u) {
    return u.id === AppState.currentUser.id;
  });

  if (index !== -1) {
    users[index].name = updatedData.name || users[index].name;
    users[index].phone = updatedData.phone || users[index].phone;

    Storage.set('users', users);
    AppState.currentUser = users[index];
    AppState.save();

    return { success: true, message: 'Данные обновлены' };
  }

  return { success: false, message: 'Ошибка обновления' };
}