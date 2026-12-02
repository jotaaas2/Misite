// Глобальные переменные
let allTasks = [];
let solvedTasks = JSON.parse(localStorage.getItem('infra_solved_tasks')) || [];
let currentCategory = 'all';

// DOM элементы
const grid = document.getElementById('tasks-grid');
const solvedCountEl = document.getElementById('solved-count');
const totalTasksCountEl = document.getElementById('total-tasks-count');
const totalScoreEl = document.getElementById('total-score');
const modal = document.getElementById('task-modal');
const closeModalBtn = document.getElementById('close-modal');
const submitFlagBtn = document.getElementById('submit-flag');
const flagInput = document.getElementById('flag-input');
const flagFeedback = document.getElementById('flag-feedback');

// Текущий открытый таск
let activeTask = null;

// Экранирование HTML (защита от XSS)
function esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Обновление статистики в шапке
function updateStats() {
    solvedCountEl.textContent = solvedTasks.length;
    totalTasksCountEl.textContent = allTasks.length;
    
    let score = 0;
    solvedTasks.forEach(id => {
        const task = allTasks.find(t => t.id === id);
        if (task) score += task.points;
    });
    totalScoreEl.textContent = score;
}

// Рендер карточек задач
function renderTasks() {
    grid.innerHTML = '';
    
    const filtered = currentCategory === 'all' 
        ? allTasks 
        : allTasks.filter(t => t.category === currentCategory);

    if (filtered.length === 0) {
        grid.innerHTML = '<p style="color: #8798ab; text-align: center; width: 100%;">В этой категории пока нет задач.</p>';
        return;
    }

    filtered.forEach(task => {
        const isSolved = solvedTasks.includes(task.id);
        const card = document.createElement('div');
        card.className = `task-card ${isSolved ? 'solved' : ''}`;
        
        // Предполагаем, что в style.css есть стили для .task-card, .card-header и т.д.
        // Если их нет, они добавятся автоматически браузером, но лучше проверить CSS.
        card.innerHTML = `
            <div class="card-header" style="display:flex; justify-content:space-between; margin-bottom:10px;">
                <span class="cat-badge" style="font-size:0.75rem; color:rgb(56,189,248);">[${esc(task.category)}]</span>
                <span class="pts-badge" style="color:rgb(0,255,136); font-weight:bold;">${task.points} pts</span>
            </div>
            <h3 style="margin-bottom: 10px; font-size: 1.1rem;">${esc(task.title)}</h3>
            <p style="color: #8798ab; font-size: 0.9rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                ${esc(task.description)}
            </p>
            <div style="margin-top: 15px; color: ${isSolved ? '#00ff88' : '#38bdf8'}; font-size: 0.85rem; font-weight: bold;">
                ${isSolved ? '✔ Узел захвачен' : 'Открыть задание →'}
            </div>
        `;
        
        card.addEventListener('click', () => openModal(task));
        grid.appendChild(card);
    });
}

// Открытие модального окна
function openModal(task) {
    activeTask = task;
    document.getElementById('modal-cat').textContent = task.category;
    document.getElementById('modal-points').textContent = `${task.points} pts`;
    document.getElementById('modal-title').textContent = task.title;
    
    let descHtml = `<p>${esc(task.description)}</p>`;
    
    // Если есть артефакт (код/конфиг), выводим его в красивом блоке
    if (task.artifact && task.artifact.trim() !== '') {
        descHtml += `
            <div style="background: rgb(5, 8, 12); padding: 12px; border-radius: 8px; border: 1px solid rgb(32, 46, 62); margin-top: 15px; font-family: monospace; font-size: 0.85rem; white-space: pre-wrap; color: rgb(0, 255, 136); overflow-x: auto;">${esc(task.artifact)}</div>
        `;
    }
    
    document.getElementById('modal-desc').innerHTML = descHtml;
    
    // Сброс формы
    flagInput.value = '';
    flagFeedback.textContent = '';
    
    // Если уже решено, блокируем ввод
    if (solvedTasks.includes(task.id)) {
        flagInput.disabled = true;
        submitFlagBtn.disabled = true;
        submitFlagBtn.textContent = 'Решено';
        flagFeedback.textContent = '✔ Вы уже захватили этот узел!';
        flagFeedback.style.color = 'rgb(0, 255, 136)';
    } else {
        flagInput.disabled = false;
        submitFlagBtn.disabled = false;
        submitFlagBtn.textContent = 'Отправить';
        flagFeedback.textContent = '';
    }

    modal.classList.remove('hidden');
}

// Закрытие модального окна
function closeModal() {
    modal.classList.add('hidden');
    activeTask = null;
}

// Проверка флага
submitFlagBtn.addEventListener('click', async () => {
    if (!activeTask) return;
    const userFlag = flagInput.value.trim();
    if (!userFlag) return;

    submitFlagBtn.disabled = true;
    submitFlagBtn.textContent = 'Проверка...';
    flagFeedback.textContent = '';

    // Хэшируем введенный флаг и сравниваем с тем, что в базе
    const userHash = await sha256(userFlag);
    
    if (userHash === activeTask.flag_hash) {
        // Успех!
        flagFeedback.textContent = '✔ Верно! Флаг принят.';
        flagFeedback.style.color = 'rgb(0, 255, 136)';
        
        // Сохраняем прогресс
        if (!solvedTasks.includes(activeTask.id)) {
            solvedTasks.push(activeTask.id);
            localStorage.setItem('infra_solved_tasks', JSON.stringify(solvedTasks));
            updateStats();
            renderTasks();
        }
        
        setTimeout(() => {
            closeModal();
        }, 1500);

    } else {
        // Ошибка
        flagFeedback.textContent = '❌ Неверный флаг. Попробуй еще раз.';
        flagFeedback.style.color = 'rgb(255, 71, 87)';
        submitFlagBtn.disabled = false;
        submitFlagBtn.textContent = 'Отправить';
    }
});

// Обработчики событий
closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
flagInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') submitFlagBtn.click();
});

// Фильтры
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.cat;
        renderTasks();
    });
});

// Сброс прогресса
document.getElementById('reset-progress').addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс?')) {
        solvedTasks = [];
        localStorage.removeItem('infra_solved_tasks');
        updateStats();
        renderTasks();
    }
});

// === ИНИЦИАЛИЗАЦИЯ: ЗАГРУЗКА ИЗ SUPABASE ===
async function init() {
    // Загружаем задачи из базы
    const { data, error } = await supabase
        .from('tasks')
        .select('id, category, title, points, description, artifact, flag_hash')
        .order('created_at', { ascending: true });

    if (error) {
        grid.innerHTML = `<p style="color: rgb(255, 71, 87); text-align: center; width: 100%;">Ошибка загрузки базы данных: ${esc(error.message)}</p>`;
        console.error(error);
        return;
    }

    allTasks = data || [];
    updateStats();
    renderTasks();
}

// Запускаем при загрузке страницы
init();
