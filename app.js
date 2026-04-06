const STORAGE_KEY = 'taskflow_todos';
const DARK_KEY = 'taskflow_dark';

let todos = loadTodos();
let currentFilter = 'all';
let currentStatus = 'all';
let searchQuery = '';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function loadTodos() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ── Date & Greeting ── */
function updateDate() {
    const now = new Date();
    $('#currentDate').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    const hour = now.getHours();
    let greeting = 'Good morning!';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon!';
    else if (hour >= 17) greeting = 'Good evening!';
    $('.greeting').textContent = greeting;
}

/* ── Add Todo ── */
$('#todoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('#taskInput').value.trim();
    if (!text) return;

    todos.unshift({
        id: generateId(),
        text,
        category: $('#categorySelect').value,
        priority: $('#prioritySelect').value,
        dueDate: $('#dueDateInput').value || null,
        completed: false,
        createdAt: Date.now()
    });

    $('#taskInput').value = '';
    saveTodos();
    render();
});

/* ── Toggle Complete ── */
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) todo.completed = !todo.completed;
    saveTodos();
    render();
}

/* ── Delete Todo ── */
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
}

/* ── Clear Completed ── */
$('#clearCompleted').addEventListener('click', () => {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
});

/* ── Filters ── */
$$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
        $$('.nav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    });
});

$$('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        $$('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentStatus = tab.dataset.status;
        render();
    });
});

/* ── Search ── */
$('#searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    render();
});

/* ── Filter & Render ── */
function getFilteredTodos() {
    return todos.filter(t => {
        if (currentStatus === 'active' && t.completed) return false;
        if (currentStatus === 'completed' && !t.completed) return false;
        if (currentFilter !== 'all' && t.category !== currentFilter) return false;
        if (searchQuery && !t.text.toLowerCase().includes(searchQuery)) return false;
        return true;
    });
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    const percent = total ? Math.round((completed / total) * 100) : 0;

    $('#totalTasks').textContent = total;
    $('#completedTasks').textContent = completed;
    $('#pendingTasks').textContent = pending;
    $('#progressPercent').textContent = percent + '%';
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function render() {
    updateStats();
    const filtered = getFilteredTodos();
    const list = $('#todoList');
    const empty = $('#emptyState');

    // Remove old items but keep empty state
    list.querySelectorAll('.todo-item').forEach(el => el.remove());

    if (filtered.length === 0) {
        empty.classList.remove('hidden');
    } else {
        empty.classList.add('hidden');
        filtered.forEach(todo => {
            const item = document.createElement('div');
            item.className = `todo-item${todo.completed ? ' completed' : ''}`;
            item.dataset.id = todo.id;

            const categoryLabel = {
                work: 'Work', personal: 'Personal',
                health: 'Health', study: 'Study'
            }[todo.category];

            const dueHtml = todo.dueDate
                ? `<span class="todo-date">Due: ${new Date(todo.dueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>`
                : '';

            item.innerHTML = `
                <div class="checkbox" data-action="toggle">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <path d="M20 6L9 17l-5-5"/>
                    </svg>
                </div>
                <div class="todo-content">
                    <div class="todo-text">${escapeHtml(todo.text)}</div>
                    <div class="todo-meta">
                        <span class="priority-dot priority-${todo.priority}" title="${todo.priority} priority"></span>
                        <span class="category-badge cat-${todo.category}">${categoryLabel}</span>
                        ${dueHtml}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="action-btn delete" data-action="delete" title="Delete">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                        </svg>
                    </button>
                </div>
            `;
            list.appendChild(item);
        });
    }
}

/* ── Event Delegation ── */
$('#todoList').addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const id = actionEl.closest('.todo-item')?.dataset.id;
    if (!id) return;

    const action = actionEl.dataset.action;
    if (action === 'toggle') toggleTodo(id);
    if (action === 'delete') deleteTodo(id);
});

/* ── Dark Mode ── */
const themeToggle = $('#themeToggle');

function applyTheme() {
    const isDark = localStorage.getItem(DARK_KEY) === 'true';
    document.body.classList.toggle('dark', isDark);
}

themeToggle.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('dark');
    document.body.classList.toggle('dark', isDark);
    localStorage.setItem(DARK_KEY, isDark);
});

/* ── Init ── */
updateDate();
applyTheme();
render();
