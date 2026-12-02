// База инфраструктурных CTF-задач (хеши SHA-256 проверены)
const tasks = getTasks();

async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message.trim());
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

let solvedTasks = JSON.parse(localStorage.getItem('infra_ctf_solved')) || [];
let currentTask = null;
let activeCategory = 'all';

const grid = document.getElementById('tasks-grid');
const solvedCountEl = document.getElementById('solved-count');
const totalScoreEl = document.getElementById('total-score');
const modal = document.getElementById('task-modal');

function render() {
    grid.innerHTML = '';
    let score = 0;

    tasks.forEach(task => {
        const isSolved = solvedTasks.includes(task.id);
        if (isSolved) score += task.points;

        if (activeCategory !== 'all' && task.category !== activeCategory) return;

        const card = document.createElement('div');
        card.className = `task-card ${isSolved ? 'solved' : ''}`;
        card.innerHTML = `
            <span class="cat-badge">${task.category}</span>
            <h3>${task.title}</h3>
            <div class="task-pts">${task.points} pts</div>
        `;
        card.addEventListener('click', () => openModal(task));
        grid.appendChild(card);
    });

    solvedCountEl.textContent = solvedTasks.length;
    totalScoreEl.textContent = score;
}

function openModal(task) {
    currentTask = task;
    document.getElementById('modal-cat').textContent = task.category;
    document.getElementById('modal-points').textContent = `${task.points} pts`;
    document.getElementById('modal-title').textContent = task.title;
    document.getElementById('modal-desc').innerHTML = `
        <p>${task.description}</p>
        ${task.artifact ? `<pre class="artifact">${task.artifact}</pre>` : ''}
    `;

    const input = document.getElementById('flag-input');
    const feedback = document.getElementById('flag-feedback');
    input.value = '';
    
    if (solvedTasks.includes(task.id)) {
        feedback.textContent = '✔ Узел уже скомпрометирован!';
        feedback.style.color = 'rgb(0, 255, 136)';
    } else {
        feedback.textContent = '';
    }

    modal.classList.remove('hidden');
    input.focus();
}

document.getElementById('submit-flag').addEventListener('click', async () => {
    if (!currentTask) return;
    const inputVal = document.getElementById('flag-input').value;
    const feedback = document.getElementById('flag-feedback');

    if (!inputVal) return;

    const hashedInput = await sha256(inputVal);
    if (hashedInput === currentTask.hash) {
        feedback.textContent = `🎉 Флаг принят! +${currentTask.points} pts начислено.`;
        feedback.style.color = 'rgb(0, 255, 136)';
        if (!solvedTasks.includes(currentTask.id)) {
            solvedTasks.push(currentTask.id);
            localStorage.setItem('infra_ctf_solved', JSON.stringify(solvedTasks));
            render();
        }
    } else {
        feedback.textContent = '❌ Доступ запрещен: неверный флаг.';
        feedback.style.color = 'rgb(255, 71, 87)';
    }
});

document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.cat;
        render();
    });
});

document.getElementById('reset-progress').addEventListener('click', () => {
    if (confirm('Сбросить прогресс захвата узлов?')) {
        solvedTasks = [];
        localStorage.removeItem('infra_ctf_solved');
        render();
    }
});

render();
