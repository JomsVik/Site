// slider.js — Модуль слайдера рекламных акций
"use strict";

// Данные для слайдов
const slides = [
  {
    image: 'images/slide1.jpg',
    title: 'Скидка 30% на молочную продукцию!',
    description: 'Только с 15 по 30 июня. Успейте купить по выгодной цене.',
    link: '#'
  },
  {
    image: 'images/slide2.jpg',
    title: 'Купи 2 сока — получи третий в подарок!',
    description: 'Акция действует на все соки бренда «ФрутЛайф».',
    link: '#'
  },
  {
    image: 'images/slide3.jpg',
    title: 'Фрукты и овощи — скидка 20%!',
    description: 'Сезонное предложение. Свежие фрукты и овощи со скидкой.',
    link: '#'
  }
];

// Класс слайдера
class Slider {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentSlide = 0;
    this.autoPlayInterval = null;
    this.autoPlayDelay = 4000;

    // Определяем базовый путь
    this.basePath = this.getBasePath();

    this.render();
    this.startAutoPlay();
    this.addEventListeners();
  }

  // Определение базового пути
  getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
      return '../';
    }
    return '';
  }

  // Отрисовка слайдера
  render() {
    this.container.innerHTML = `
      <div class="slider-wrapper">
        <div class="slider-track">
          ${slides.map((slide, index) => `
            <div class="slider-slide ${index === 0 ? 'active' : ''}">
              <img src="${this.basePath}${slide.image}" 
                   alt="${slide.title}" 
                   class="slider-image"
                   onerror="this.style.display='none'; this.parentElement.style.backgroundColor='${this.getSlideColor(index)}';">
              <div class="slider-overlay"></div>
              <div class="slider-content">
                <h2>${slide.title}</h2>
                <p>${slide.description}</p>
                <a href="${slide.link}" class="slider-link">Подробнее</a>
              </div>
            </div>
          `).join('')}
        </div>
        <button class="slider-prev">&#10094;</button>
        <button class="slider-next">&#10095;</button>
        <div class="slider-dots">
          ${slides.map((_, i) => `
            <span class="slider-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></span>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Запасной цвет фона для каждого слайда (если картинка не загрузилась)
  getSlideColor(index) {
    const colors = ['#FF6B6B', '#4ECDC4', '#FFD93D'];
    return colors[index % colors.length];
  }

  // Переключение на указанный слайд
  goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    this.currentSlide = index;

    const track = this.container.querySelector('.slider-track');
    track.style.transform = `translateX(-${index * 100}%)`;

    this.container.querySelectorAll('.slider-slide').forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });

    this.container.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  // Следующий слайд
  nextSlide() {
    this.goToSlide(this.currentSlide + 1);
  }

  // Предыдущий слайд
  prevSlide() {
    this.goToSlide(this.currentSlide - 1);
  }

  // Запуск автопрокрутки
  startAutoPlay() {
    this.stopAutoPlay();
    this.autoPlayInterval = setInterval(() => this.nextSlide(), this.autoPlayDelay);
  }

  // Остановка автопрокрутки
  stopAutoPlay() {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
    }
  }

  // Добавление обработчиков событий
  addEventListeners() {
    this.container.querySelector('.slider-prev').addEventListener('click', () => {
      this.prevSlide();
      this.startAutoPlay();
    });

    this.container.querySelector('.slider-next').addEventListener('click', () => {
      this.nextSlide();
      this.startAutoPlay();
    });

    this.container.querySelectorAll('.slider-dot').forEach(dot => {
      dot.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        this.goToSlide(index);
        this.startAutoPlay();
      });
    });

    this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
    this.container.addEventListener('mouseleave', () => this.startAutoPlay());
  }
}

// Инициализация слайдера при загрузке страницы
let mainSlider;
document.addEventListener('DOMContentLoaded', () => {
  const sliderContainer = document.getElementById('promo-slider');
  if (sliderContainer) {
    mainSlider = new Slider('promo-slider');
  }
});