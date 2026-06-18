// game.js — Модуль игры «Угадай число» для получения бонусов
"use strict";

const GameState = {
  targetNumber: 0,
  attemptsLeft: 3,
  maxAttempts: 3,
  minNumber: 1,
  maxNumber: 10,
  isActive: false,
  bonusAmount: 10
};


function initGame() {
  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;

  renderGameStart();
}

function renderGameStart() {
  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;

  gameContainer.innerHTML = `
    <div class="game-card">
      <h3>🎮 Игра «Угадай число»</h3>
      <p class="game-description">
        Угадайте число от ${GameState.minNumber} до ${GameState.maxNumber} 
        с ${GameState.maxAttempts} попыток и получите 
        <strong>+${GameState.bonusAmount} бонусов</strong> для покупок!
      </p>
      <p class="game-bonuses-info">
        Ваш баланс бонусов: <strong>${AppState.bonuses}</strong> 💰
      </p>
      <button class="btn-start-game" onclick="startGame()">
        🎯 Начать игру
      </button>
    </div>
  `;
}


function startGame() {

  GameState.targetNumber = Math.floor(Math.random() * GameState.maxNumber) + GameState.minNumber;
  GameState.attemptsLeft = GameState.maxAttempts;
  GameState.isActive = true;

  renderGameActive();

  console.log('Загаданное число:', GameState.targetNumber);
}


function renderGameActive() {
  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;

  gameContainer.innerHTML = `
    <div class="game-card game-active">
      <h3>🎮 Угадайте число!</h3>
      <p class="game-range">
        От <strong>${GameState.minNumber}</strong> до <strong>${GameState.maxNumber}</strong>
      </p>
      <p class="game-attempts">
        Осталось попыток: <strong>${GameState.attemptsLeft}</strong> из ${GameState.maxAttempts}
      </p>
      <div class="game-guess-area">
        <input type="number" 
               id="guess-input" 
               class="guess-input" 
               min="${GameState.minNumber}" 
               max="${GameState.maxNumber}" 
               placeholder="Ваше число">
        <button class="btn-guess" onclick="makeGuess()">Проверить</button>
      </div>
      <div id="game-hint" class="game-hint"></div>
      <div id="game-history" class="game-history"></div>
    </div>
  `;


  setTimeout(() => {
    const input = document.getElementById('guess-input');
    if (input) input.focus();
  }, 100);


  const guessInput = document.getElementById('guess-input');
  if (guessInput) {
    guessInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') makeGuess();
    });
  }
}


function makeGuess() {
  if (!GameState.isActive) return;

  const guessInput = document.getElementById('guess-input');
  const hintElement = document.getElementById('game-hint');
  const historyElement = document.getElementById('game-history');

  if (!guessInput || !hintElement) return;

  const guess = parseInt(guessInput.value);

  if (isNaN(guess) || guess < GameState.minNumber || guess > GameState.maxNumber) {
    hintElement.innerHTML = `<span class="hint-error">Введите число от ${GameState.minNumber} до ${GameState.maxNumber}!</span>`;
    guessInput.value = '';
    guessInput.focus();
    return;
  }

  const previousGuesses = historyElement?.dataset.guesses 
    ? JSON.parse(historyElement.dataset.guesses) 
    : [];

  if (previousGuesses.includes(guess)) {
    hintElement.innerHTML = '<span class="hint-error">Вы уже называли это число!</span>';
    guessInput.value = '';
    guessInput.focus();
    return;
  }


  previousGuesses.push(guess);
  if (historyElement) {
    historyElement.dataset.guesses = JSON.stringify(previousGuesses);
    historyElement.innerHTML = `Ваши попытки: ${previousGuesses.join(', ')}`;
  }

 
  GameState.attemptsLeft--;

 
  if (guess === GameState.targetNumber) {
    // Победа!
    winGame();
    return;
  }

  if (GameState.attemptsLeft <= 0) {
    // Поражение
    loseGame();
    return;
  }

 
  const hint = guess < GameState.targetNumber 
    ? '📈 Загаданное число БОЛЬШЕ' 
    : '📉 Загаданное число МЕНЬШЕ';

  hintElement.innerHTML = `<span class="hint-info">${hint}</span>`;
  guessInput.value = '';
  guessInput.focus();


  const attemptsElement = document.querySelector('.game-attempts strong');
  if (attemptsElement) {
    attemptsElement.textContent = GameState.attemptsLeft;
  }
}


function winGame() {
  GameState.isActive = false;


  AppState.bonuses += GameState.bonusAmount;
  AppState.save();

  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;

  gameContainer.innerHTML = `
    <div class="game-card game-win">
      <h3>🎉 Поздравляем!</h3>
      <p class="game-result-text">
        Вы угадали число <strong>${GameState.targetNumber}</strong>!
      </p>
      <p class="game-bonus-earned">
        Вы получаете <strong>+${GameState.bonusAmount} бонусов</strong> 💰
      </p>
      <p class="game-bonus-total">
        Всего бонусов: <strong>${AppState.bonuses}</strong>
      </p>
      <button class="btn-play-again" onclick="startGame()">
        🎯 Сыграть ещё раз
      </button>
    </div>
  `;

  showNotification(`Вы выиграли ${GameState.bonusAmount} бонусов!`);
}

function loseGame() {
  GameState.isActive = false;

  const gameContainer = document.getElementById('game-container');
  if (!gameContainer) return;

  gameContainer.innerHTML = `
    <div class="game-card game-lose">
      <h3>😔 Не угадали</h3>
      <p class="game-result-text">
        Было загадано число <strong>${GameState.targetNumber}</strong>
      </p>
      <p class="game-try-again">
        Попробуйте ещё раз — у вас обязательно получится!
      </p>
      <button class="btn-play-again" onclick="startGame()">
        🎯 Попробовать снова
      </button>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initGame();
});