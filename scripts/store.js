// --- O CÉREBRO DA APLICAÇÃO: GERENCIADOR DE ESTADO (STORE) ---
// Responsabilidade: Manter, manipular e salvar todos os dados da aplicação.
// Não interage diretamente com o DOM. Apenas gerencia os arrays e objetos de dados.

const state = {
    cards: [],
    sales: [],
    financialData: [
        { x: new Date('2025-09-01').getTime(), o: 100, h: 105, l: 98, c: 102, v: 500 },
        { x: new Date('2025-09-02').getTime(), o: 102, h: 110, l: 101, c: 108, v: 700 },
        { x: new Date('2025-09-03').getTime(), o: 108, h: 109, l: 105, c: 106, v: 650 },
        { x: new Date('2025-09-04').getTime(), o: 106, h: 108, l: 100, c: 101, v: 450 },
        { x: new Date('2025-09-05').getTime(), o: 101, h: 112, l: 101, c: 110, v: 800 },
        { x: new Date('2025-09-06').getTime(), o: 110, h: 111, l: 108, c: 109, v: 550 },
    ],
    userPreferences: {
        theme: 'light' // 'light' ou 'dark'
    }
};

const cardColors = ['#fff8b8', '#d4e4ff', '#ffdfd4', '#dfffe0', '#e9d4ff'];

function saveCards() {
    localStorage.setItem('taskCards', JSON.stringify(state.cards));
}

function saveSales() {
    localStorage.setItem('sales', JSON.stringify(state.sales));
}

function savePreferences() {
    localStorage.setItem('userPrefs', JSON.stringify(state.userPreferences));
}

export { state };

export function loadState() {
    state.cards = JSON.parse(localStorage.getItem('taskCards')) || [];
    state.sales = JSON.parse(localStorage.getItem('sales')) || [];
    state.userPreferences = JSON.parse(localStorage.getItem('userPrefs')) || { theme: 'light' };
}

export function addCard(title) {
    if (!title) return;

    const newCard = {
        id: Date.now(),
        title: title,
        color: cardColors[state.cards.length % cardColors.length],
        tasks: []
    };
    state.cards.push(newCard);
    saveCards();
}

export function addTask(cardId, taskText) {
    if (!taskText) return;

    const card = state.cards.find(c => c.id === cardId);
    if (card) {
        const newTask = {
            id: Date.now() + Math.random(),
            text: taskText,
            completed: false,
            dueDate: null,
            tags: [],
            status: 'todo'
        };
        card.tasks.push(newTask);
        saveCards();
    }
}

export function toggleTaskCompleted(cardId, taskIndex) {
    const card = state.cards.find(c => c.id === cardId);
    if (card && card.tasks[taskIndex]) {
        const task = card.tasks[taskIndex];
        task.completed = !task.completed;
        task.status = task.completed ? 'done' : 'todo';
        saveCards();
    }
}

export function addSale(count) {
    if (isNaN(count) || count <= 0) return;

    state.sales.push({
        count: count,
        date: new Date().toLocaleDateString('pt-BR')
    });
    saveSales();
}

export function setTheme(theme) {
    state.userPreferences.theme = theme;
    savePreferences();
}