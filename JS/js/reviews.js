// reviews.js — Модуль отзывов о товарах (CRUD + звёздный рейтинг)
"use strict";

function getReviews(productId) {
  const allReviews = Storage.get('reviews') || [];
  return allReviews.filter(review => review.productId === productId);
}

function saveReviews(allReviews) {
  Storage.set('reviews', allReviews);
}


function renderReviews(productId) {
  const reviewsContainer = document.getElementById('reviews-container');
  const reviewsList = document.getElementById('reviews-list');
  const reviewForm = document.getElementById('review-form');

  if (!reviewsContainer || !reviewsList) return;

  const reviews = getReviews(productId);


  if (reviewForm) {
    if (AppState.isLoggedIn()) {

      const userReview = reviews.find(r => r.userId === AppState.currentUser.id);
      if (userReview) {
        reviewForm.style.display = 'none';
      } else {
        reviewForm.style.display = 'block';
        setupStarRating(productId);
      }
    } else {
      reviewForm.style.display = 'none';
    }
  }


  if (reviews.length === 0) {
    reviewsList.innerHTML = '<p class="no-reviews">Пока нет отзывов. Будьте первым!</p>';
  } else {

    reviews.sort((a, b) => new Date(b.date) - new Date(a.date));

    let reviewsHTML = '';

    reviews.forEach(review => {
      const isOwner = AppState.isLoggedIn() && AppState.currentUser.id === review.userId;
      const isEditing = review.isEditing || false;

      reviewsHTML += `
        <div class="review-item" data-review-id="${review.id}">
          <div class="review-header">
            <span class="review-author">${review.authorName}</span>
            <span class="review-date">${formatDate(review.date)}</span>
          </div>
          <div class="review-rating">
            ${renderStarsStatic(review.rating)}
          </div>
          ${isEditing ? `
            <div class="review-edit-form">
              <textarea id="edit-text-${review.id}" rows="3">${review.text}</textarea>
              <div class="edit-rating" id="edit-rating-${review.id}">
                ${[1, 2, 3, 4, 5].map(star => `
                  <span class="edit-star ${star <= review.rating ? 'active' : ''}" data-rating="${star}">★</span>
                `).join('')}
              </div>
              <div class="edit-actions">
                <button onclick="saveEditReview('${review.id}')">Сохранить</button>
                <button onclick="cancelEditReview('${review.id}')">Отмена</button>
              </div>
            </div>
          ` : `
            <div class="review-text">${review.text}</div>
          `}
          ${isOwner && !isEditing ? `
            <div class="review-owner-actions">
              <button class="btn-edit-review" onclick="editReview('${review.id}')">✎ Редактировать</button>
              <button class="btn-delete-review" onclick="deleteReview('${review.id}', ${productId})">✕ Удалить</button>
            </div>
          ` : ''}
        </div>
      `;
    });

    reviewsList.innerHTML = reviewsHTML;

    reviews.forEach(review => {
      if (review.isEditing) {
        setupEditStarRating(review.id);
      }
    });
  }


  renderAverageRating(productId);
}

function renderStarsStatic(rating) {
  let starsHTML = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      starsHTML += '<span class="star filled">★</span>';
    } else if (i - 0.5 <= rating) {
      starsHTML += '<span class="star half">★</span>';
    } else {
      starsHTML += '<span class="star empty">★</span>';
    }
  }
  return starsHTML;
}

function renderAverageRating(productId) {
  const averageContainer = document.getElementById('average-rating');
  if (!averageContainer) return;

  const reviews = getReviews(productId);

  if (reviews.length === 0) {
    averageContainer.innerHTML = '<span>Нет оценок</span>';
    return;
  }

  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const average = totalRating / reviews.length;

  averageContainer.innerHTML = `
    <span class="avg-rating-value">${average.toFixed(1)}</span>
    <span class="avg-rating-stars">${renderStarsStatic(average)}</span>
    <span class="avg-rating-count">(${reviews.length} отзывов)</span>
  `;
}

function setupStarRating(productId) {
  const starsContainer = document.getElementById('rating-stars');
  if (!starsContainer) return;

  let selectedRating = 0;

  starsContainer.innerHTML = '';

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('span');
    star.className = 'rating-star';
    star.textContent = '★';
    star.dataset.rating = i;

    star.addEventListener('mouseenter', () => {
      highlightStars(i);
    });

    star.addEventListener('click', () => {
      selectedRating = i;
      highlightStars(i);
      starsContainer.dataset.selectedRating = i;
    });

    starsContainer.appendChild(star);
  }

  starsContainer.addEventListener('mouseleave', () => {
    highlightStars(parseInt(starsContainer.dataset.selectedRating) || 0);
  });
}

function highlightStars(count) {
  const stars = document.querySelectorAll('#rating-stars .rating-star');
  stars.forEach((star, index) => {
    star.classList.toggle('active', index < count);
  });
}

function addReview(productId) {
  if (!AppState.isLoggedIn()) {
    showNotification('Необходимо авторизоваться');
    return;
  }

  const starsContainer = document.getElementById('rating-stars');
  const selectedRating = parseInt(starsContainer?.dataset.selectedRating) || 0;
  const reviewText = document.getElementById('review-text')?.value.trim();


  if (selectedRating === 0) {
    showNotification('Пожалуйста, поставьте оценку');
    return;
  }

  if (!reviewText) {
    showNotification('Пожалуйста, напишите текст отзыва');
    return;
  }

  if (reviewText.length < 10) {
    showNotification('Текст отзыва должен содержать минимум 10 символов');
    return;
  }

  const newReview = {
    id: generateId(),
    productId: productId,
    userId: AppState.currentUser.id,
    authorName: AppState.currentUser.name,
    rating: selectedRating,
    text: reviewText,
    date: getCurrentDate(),
    isEditing: false
  };

  const allReviews = Storage.get('reviews') || [];
  allReviews.push(newReview);
  saveReviews(allReviews);

  document.getElementById('review-text').value = '';
  starsContainer.dataset.selectedRating = '0';
  highlightStars(0);


  renderReviews(productId);
  showNotification('Отзыв успешно добавлен!');
}


function editReview(reviewId) {
  const allReviews = Storage.get('reviews') || [];
  const review = allReviews.find(r => r.id === reviewId);

  if (review) {
    review.isEditing = true;
    saveReviews(allReviews);
    renderReviews(review.productId);
  }
}


function cancelEditReview(reviewId) {
  const allReviews = Storage.get('reviews') || [];
  const review = allReviews.find(r => r.id === reviewId);

  if (review) {
    review.isEditing = false;
    saveReviews(allReviews);
    renderReviews(review.productId);
  }
}


function saveEditReview(reviewId) {
  const allReviews = Storage.get('reviews') || [];
  const review = allReviews.find(r => r.id === reviewId);

  if (!review) return;

  const newText = document.getElementById(`edit-text-${reviewId}`)?.value.trim();

  if (!newText || newText.length < 10) {
    showNotification('Текст отзыва должен содержать минимум 10 символов');
    return;
  }

  const editRatingContainer = document.getElementById(`edit-rating-${reviewId}`);
  const activeStars = editRatingContainer?.querySelectorAll('.edit-star.active').length || review.rating;

  review.text = newText;
  review.rating = activeStars;
  review.isEditing = false;
  review.editedDate = getCurrentDate();

  saveReviews(allReviews);
  renderReviews(review.productId);
  showNotification('Отзыв обновлён');
}

function setupEditStarRating(reviewId) {
  const editRatingContainer = document.getElementById(`edit-rating-${reviewId}`);
  if (!editRatingContainer) return;

  const stars = editRatingContainer.querySelectorAll('.edit-star');

  stars.forEach(star => {
    star.addEventListener('click', () => {
      const rating = parseInt(star.dataset.rating);
      stars.forEach((s, index) => {
        s.classList.toggle('active', index < rating);
      });
    });
  });
}

function deleteReview(reviewId, productId) {
  if (!confirm('Вы уверены, что хотите удалить отзыв?')) return;

  let allReviews = Storage.get('reviews') || [];
  allReviews = allReviews.filter(r => r.id !== reviewId);
  saveReviews(allReviews);

  renderReviews(productId);
  showNotification('Отзыв удалён');
}