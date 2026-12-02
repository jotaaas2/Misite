// 1. Переключение темы (по умолчанию включена стильная темная)
const themeBtn = document.getElementById('theme-toggle');

if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light');
    themeBtn.textContent = '🌙';
}

themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
});

// 2. Эффект печатающегося текста в заголовке
const phrases = [
    'крутые веб-проекты',
    'скрипты на Python',
    'игры и алгоритмы',
    'будущее в коде'
];
const typingEl = document.getElementById('typing-text');
let phraseIdx = 0;
let charIdx = 0;
let isDeleting = false;

function typeEffect() {
    const current = phrases[phraseIdx];
    typingEl.textContent = current.substring(0, charIdx);

    if (!isDeleting && charIdx < current.length) {
        charIdx++;
        setTimeout(typeEffect, 90);
    } else if (isDeleting && charIdx > 0) {
        charIdx--;
        setTimeout(typeEffect, 45);
    } else {
        isDeleting = !isDeleting;
        if (!isDeleting) phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(typeEffect, isDeleting ? 1400 : 300);
    }
}
typeEffect();

// 3. Логика мини-игры "Взлом кода"
let secretNumber = Math.floor(Math.random() * 100) + 1;
let attempts = 0;

const guessInput = document.getElementById('guess-input');
const guessBtn = document.getElementById('guess-btn');
const resetBtn = document.getElementById('reset-btn');
const gameMsg = document.getElementById('game-message');
const attemptsCount = document.getElementById('attempts-count');

function checkGuess() {
    const val = Number(guessInput.value);
    if (!val || val < 1 || val > 100) {
        gameMsg.textContent = '⚠️ Введи число от 1 до 100!';
        gameMsg.style.color = 'rgb(245, 158, 11)';
        return;
    }

    attempts++;
    attemptsCount.textContent = attempts;

    if (val === secretNumber) {
        gameMsg.textContent = `🎉 Взлом успешен! Загаданное число: ${secretNumber}`;
        gameMsg.style.color = 'rgb(16, 185, 129)';
        guessBtn.disabled = true;
    } else if (val < secretNumber) {
        gameMsg.textContent = '🔼 Слишком мало! Бери выше.';
        gameMsg.style.color = 'rgb(59, 130, 246)';
    } else {
        gameMsg.textContent = '🔽 Слишком много! Бери ниже.';
        gameMsg.style.color = 'rgb(139, 92, 246)';
    }
    guessInput.value = '';
    guessInput.focus();
}

guessBtn.addEventListener('click', checkGuess);
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkGuess();
});

resetBtn.addEventListener('click', () => {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    attemptsCount.textContent = '0';
    gameMsg.textContent = 'Новое число загадано. Удачи!';
    gameMsg.style.color = 'inherit';
    guessBtn.disabled = false;
    guessInput.value = '';
});
