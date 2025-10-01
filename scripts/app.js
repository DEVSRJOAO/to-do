// --- O MAESTRO DA APLICAÇÃO: PONTO DE ENTRADA (APP) ---
// Responsabilidade: Orquestrar a aplicação, lidar com a lógica de
// interação e conectar o 'store' (dados) com a 'ui' (visualização).

import * as store from './store.js';
import * as ui from './ui.js';

const viewState = {
    currentView: 'grid',
    dashboardPeriod: 'all'
};

function renderTasks() {
    ui.updateActiveViewButton(viewState.currentView);
    if (viewState.currentView === 'grid') {
        ui.renderGridView(store.state.cards);
    } else {
        ui.renderKanbanView(store.state.cards);
    }
}

function renderDashboard() {
    const period = viewState.dashboardPeriod;
    ui.updateActiveFilterButton(period);

    const now = new Date();
    const allSales = store.state.sales;
    const allTasks = store.state.cards.flatMap(card => card.tasks);

    let filteredSales = allSales;
    let filteredTasks = allTasks;

    if (period !== 'all') {
        const daysToSubtract = Number(period);
        filteredSales = allSales.filter(sale => {
            const [day, month, year] = sale.date.split('/').map(Number);
            const saleDate = new Date(year, month - 1, day);
            const timeDiff = now.getTime() - saleDate.getTime();
            const dayDiff = timeDiff / (1000 * 3600 * 24);
            return dayDiff <= daysToSubtract;
        });
    }

    ui.updateSalesChart(filteredSales);
    ui.updateTasksChart(filteredTasks);
    ui.renderFinancialChart(store.state.financialData);
}

function init() {
    // NAVEGAÇÃO, MENU E TEMA
    ui.elements.menuIcon.addEventListener('click', () => ui.elements.sideMenu.classList.toggle('show'));
    ui.elements.dashboardLink.addEventListener('click', () => {
        ui.showDashboardView();
        renderDashboard();
    });
    ui.elements.tasksLink.addEventListener('click', ui.showTasksView);

    ui.elements.themeToggleBtn.addEventListener('click', () => {
        const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        store.setTheme(newTheme);
        ui.updateTheme(newTheme);
    });

    // CONTROLES DE VISUALIZAÇÃO DE TAREFAS
    ui.elements.viewGridBtn.addEventListener('click', () => {
        viewState.currentView = 'grid';
        renderTasks();
    });
    ui.elements.viewKanbanBtn.addEventListener('click', () => {
        viewState.currentView = 'kanban';
        renderTasks();
    });

    // CONTROLES DE FILTRO DO DASHBOARD
    ui.elements.dashboardFilters.addEventListener('click', (event) => {
        if (event.target.tagName === 'BUTTON') {
            const period = event.target.dataset.period;
            viewState.dashboardPeriod = period;
            renderDashboard();
        }
    });

    // AÇÕES DE CARTÕES
    ui.elements.addCardBtn.addEventListener('click', () => {
        const title = ui.elements.cardTitleInput.value;
        if (title) {
            store.addCard(title);
            renderTasks();
            ui.elements.cardTitleInput.value = '';
        }
    });
    
    // AÇÕES DE TAREFAS
    ui.elements.cardContainer.addEventListener('click', event => {
        if (event.target.classList.contains('add-task-btn')) {
            const cardElement = event.target.closest('.note-card');
            const newTaskArea = cardElement.querySelector('.new-task-area');
            newTaskArea.classList.toggle('hidden');
            if (!newTaskArea.classList.contains('hidden')) {
                newTaskArea.querySelector('input').focus();
            }
        }
    });

    ui.elements.cardContainer.addEventListener('keypress', event => {
        if (event.key === 'Enter' && event.target.matches('.new-task-area input')) {
            const cardElement = event.target.closest('.note-card');
            const cardId = Number(cardElement.dataset.cardId);
            const taskText = event.target.value;
            if (taskText) {
                store.addTask(cardId, taskText);
                event.target.value = '';
                renderTasks();
            }
        }
    });

    ui.elements.cardContainer.addEventListener('change', event => {
        if (event.target.type === 'checkbox') {
            const cardElement = event.target.closest('.note-card');
            const listItem = event.target.closest('li');
            const cardId = Number(cardElement.dataset.cardId);
            const taskIndex = Number(listItem.dataset.taskIndex);

            store.toggleTaskCompleted(cardId, taskIndex);
            
            if (viewState.currentView === 'grid') {
                ui.updateTaskStatusInUI(event.target);
            } else {
                renderTasks();
            }
            ui.updateTasksChart(store.state.cards.flatMap(card => card.tasks));
        }
    });

    // AÇÕES DE VENDAS
    ui.elements.addSaleBtn.addEventListener('click', () => {
        const count = Number(ui.elements.dailySalesInput.value);
        if (count > 0) {
            store.addSale(count);
            renderDashboard();
            ui.elements.dailySalesInput.value = '';
        }
    });

    // CARGA INICIAL DA APLICAÇÃO
    store.loadState();
    ui.updateTheme(store.state.userPreferences.theme);
    renderTasks();
}

// Garante que o script só vai rodar depois que todo o HTML estiver pronto.
document.addEventListener('DOMContentLoaded', init);