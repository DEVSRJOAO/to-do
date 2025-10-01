// --- O ROSTO DA APLICAÇÃO: MÓDULO DE INTERFACE (UI) ---
// Responsabilidade: Controlar todos os elementos do DOM, renderizar
// informações na tela e formatar dados para exibição.

export const elements = {
    dashboardFilters: document.getElementById('dashboard-filters'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    menuIcon: document.getElementById('menu-icon'),
    sideMenu: document.getElementById('side-menu'),
    tasksLink: document.getElementById('tasksLink'),
    dashboardLink: document.getElementById('dashboardLink'),
    mainTitle: document.querySelector('header h1'),
    todoSection: document.getElementById('todo-section'),
    dashboardSection: document.getElementById('dashboard-section'),
    viewControls: document.getElementById('view-controls'),
    viewGridBtn: document.getElementById('viewGridBtn'),
    viewKanbanBtn: document.getElementById('viewKanbanBtn'),
    cardTitleInput: document.getElementById('cardTitleInput'),
    addCardBtn: document.getElementById('addCardBtn'),
    cardContainer: document.getElementById('card-container'),
    dailySalesInput: document.getElementById('dailySalesInput'),
    addSaleBtn: document.getElementById('addSaleBtn'),
    totalSalesEl: document.getElementById('totalSales'),
    averageTicketEl: document.getElementById('averageTicket'),
    salesChart: document.getElementById('salesChart'),
    tasksChart: document.getElementById('tasksChart'),
    financialChart: document.getElementById('financialChart'),
};

let mySalesChart;
let myTasksChart;
let myFinancialChart;


export function renderGridView(cards) {
    elements.cardContainer.innerHTML = '';
    elements.cardContainer.className = 'card-container';
    cards.forEach(card => {
        const cardElement = createCardElement(card);
        elements.cardContainer.appendChild(cardElement);
    });
}

export function renderKanbanView(cards) {
    elements.cardContainer.innerHTML = `
        <div class="kanban-column"><h2>A Fazer</h2><div class="kanban-tasks" data-status="todo"></div></div>
        <div class="kanban-column"><h2>Em Andamento</h2><div class="kanban-tasks" data-status="doing"></div></div>
        <div class="kanban-column"><h2>Concluído</h2><div class="kanban-tasks" data-status="done"></div></div>
    `;
    elements.cardContainer.className = 'kanban-board';

    const allTasks = cards.flatMap(card => card.tasks.map(task => ({...task, cardColor: card.color})));
    
    allTasks.forEach(task => {
        const column = elements.cardContainer.querySelector(`.kanban-tasks[data-status="${task.status}"]`);
        if (column) {
            const taskElement = createKanbanTaskElement(task);
            column.appendChild(taskElement);
        }
    });
}

function createCardElement(card) {
    const cardElement = document.createElement('div');
    cardElement.className = 'note-card';

    // ALTERAÇÃO APLICADA AQUI:
    // Só aplica a cor pastel se NÃO estiver no modo escuro
    if (!document.body.classList.contains('dark-mode')) {
        cardElement.style.backgroundColor = card.color;
    }
    
    cardElement.dataset.cardId = card.id;

    cardElement.innerHTML = `
        <div class="card-header">
            <h3>${card.title}</h3>
            <button class="add-task-btn" aria-label="Adicionar nova tarefa">+</button>
        </div>
        <ul class="task-list">
            ${card.tasks.map((task, index) => createTaskListItem(task, index)).join('')}
        </ul>
        <div class="new-task-area hidden">
            <input type="text" placeholder="Nova tarefa e pressione Enter...">
        </div>
    `;
    return cardElement;
}

function createTaskListItem(task, index) {
    return `
        <li class="${task.completed ? 'completed' : ''}" data-task-index="${index}">
            <div class="task-main">
                <input type="checkbox" ${task.completed ? 'checked' : ''}>
                <label>${task.text}</label>
            </div>
            <div class="task-details">
                ${task.dueDate ? `<span class="due-date">📅 ${task.dueDate}</span>` : ''}
                <div class="tags-container">
                    ${task.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        </li>
    `;
}

function createKanbanTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'kanban-task';
    
    // Aplica a cor do card original na borda do item kanban
    if (!document.body.classList.contains('dark-mode')) {
        taskElement.style.borderLeftColor = card.color;
    }

    taskElement.innerHTML = `
        <p>${task.text}</p>
        <div class="task-details">
             ${task.dueDate ? `<span class="due-date">📅 ${task.dueDate}</span>` : ''}
             <div class="tags-container">
                 ${task.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
             </div>
        </div>
    `;
    return taskElement;
}

export function updateTaskStatusInUI(checkbox) {
    const listItem = checkbox.closest('li');
    listItem.classList.toggle('completed', checkbox.checked);
}

export function updateTheme(theme) {
    document.body.classList.toggle('dark-mode', theme === 'dark');
    elements.themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

export function updateActiveViewButton(view) {
    elements.viewGridBtn.classList.toggle('active', view === 'grid');
    elements.viewKanbanBtn.classList.toggle('active', view === 'kanban');
}

export function updateActiveFilterButton(period) {
    elements.dashboardFilters.querySelectorAll('button').forEach(button => {
        button.classList.toggle('active', button.dataset.period === period);
    });
}

export function updateSalesChart(filteredSales) {
    const salesChartCanvas = elements.salesChart.getContext('2d');
    const totalSales = filteredSales.reduce((sum, sale) => sum + (Number(sale.count) || 0), 0);
    const averageTicket = filteredSales.length > 0 ? totalSales / filteredSales.length : 0;
    
    elements.totalSalesEl.textContent = totalSales;
    elements.averageTicketEl.textContent = averageTicket.toFixed(1);
    
    const salesByDay = filteredSales.reduce((acc, sale) => {
        if (sale && typeof sale.count === 'number') {
            acc[sale.date] = (acc[sale.date] || 0) + sale.count;
        }
        return acc;
    }, {});

    if (mySalesChart) mySalesChart.destroy();
    
    mySalesChart = new Chart(salesChartCanvas, {
        type: 'bar',
        data: {
            labels: Object.keys(salesByDay),
            datasets: [{
                label: 'Vendas por Dia',
                data: Object.values(salesByDay),
                backgroundColor: 'rgba(9, 132, 227, 0.6)',
                borderColor: 'rgba(9, 132, 227, 1)',
                borderWidth: 1
            }]
        },
        options: { 
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } } 
        }
    });
}

export function updateTasksChart(filteredTasks) {
    const tasksChartCanvas = elements.tasksChart.getContext('2d');
    let completed = 0, pending = 0;
    filteredTasks.forEach(task => task.completed ? completed++ : pending++);
    
    if (myTasksChart) myTasksChart.destroy();
    
    myTasksChart = new Chart(tasksChartCanvas, {
        type: 'doughnut',
        data: {
            labels: ['Concluídas', 'Pendentes'],
            datasets: [{
                data: [completed, pending],
                backgroundColor: ['rgba(0, 184, 148, 0.7)', 'rgba(232, 67, 147, 0.7)'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
        }
    });
}

export function renderFinancialChart(data) {
    const financialChartCanvas = elements.financialChart.getContext('2d');
    if (myFinancialChart) {
        myFinancialChart.destroy();
    }

    const volumeData = data.map(d => ({ x: d.x, y: d.v }));

    myFinancialChart = new Chart(financialChartCanvas, {
        type: 'candlestick',
        data: {
            datasets: [
                {
                    label: 'Preço (OHLC)',
                    data: data,
                    borderColor: 'black',
                    color: {
                        up: 'rgba(0, 184, 148, 1)',
                        down: 'rgba(232, 67, 147, 1)',
                        unchanged: 'rgba(128, 128, 128, 1)',
                    },
                },
                {
                    label: 'Volume',
                    type: 'bar',
                    data: volumeData,
                    backgroundColor: 'rgba(9, 132, 227, 0.4)',
                    borderColor: 'rgba(9, 132, 227, 1)',
                    yAxisID: 'yVolume',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    type: 'time',
                    time: { unit: 'day', displayFormats: { day: 'dd/MM' } },
                    ticks: { source: 'auto' }
                },
                y: {
                    beginAtZero: false,
                    position: 'left',
                    title: { display: true, text: 'Preço' }
                },
                yVolume: {
                    beginAtZero: true,
                    position: 'right',
                    title: { display: true, text: 'Volume' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

export function showDashboardView() {
    elements.todoSection.classList.add("hidden");
    elements.dashboardSection.classList.remove("hidden");
    elements.mainTitle.textContent = "Painel de Desempenho";
    elements.sideMenu.classList.remove("show");
}

export function showTasksView() {
    elements.dashboardSection.classList.add("hidden");
    elements.todoSection.classList.remove("hidden");
    elements.mainTitle.textContent = "Painel de Controle";
    elements.sideMenu.classList.remove("show");
}