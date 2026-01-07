// Inicializar selects de mes y año
function initializeBudgetSelects() {
    const monthSelect = document.getElementById('budget-month');
    const yearInput = document.getElementById('budget-year');
    
    const months = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    
    months.forEach((name, index) => {
        const option = document.createElement('option');
        option.value = index + 1;
        option.textContent = name;
        if (index + 1 === currentMonth) option.selected = true;
        monthSelect.appendChild(option);
    });
    
    yearInput.value = currentYear;
}

async function loadBudgetStatus() {
    try {
        const status = await api.get('/budgets/status');
        const container = document.getElementById('budgets-status');
        
        if (status.length === 0) {
            container.innerHTML = '<p>No hay presupuestos configurados para este mes</p>';
            return;
        }
        
        container.innerHTML = status.map(budget => {
            const percentage = budget.percentage_used;
            let progressClass = 'normal';
            if (percentage >= 100) progressClass = 'danger';
            else if (percentage >= 75) progressClass = 'warning';
            
            return `
                <div class="budget-item">
                    <div class="budget-info">
                        <h4>${budget.category_name || 'Presupuesto Global'}</h4>
                        <p>Gastado: <strong>${budget.spent.toFixed(2)}</strong> de ${budget.budget_amount.toFixed(2)}</p>
                        <p>Restante: <strong>${budget.remaining.toFixed(2)}</strong></p>
                        <div class="budget-progress">
                            <div class="progress-bar">
                                <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                            </div>
                            <p>${percentage.toFixed(0)}% usado ${budget.is_exceeded ? '⚠️ EXCEDIDO' : ''}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error cargando estado de presupuestos:', error);
        const container = document.getElementById('budgets-status');
        container.innerHTML = '<p>Error cargando presupuestos</p>';
    }
}

async function loadBudgets() {
    try {
        const now = new Date();
        const budgets = await api.get(`/budgets/?month=${now.getMonth() + 1}&year=${now.getFullYear()}`);
        const container = document.getElementById('budgets-list');
        
        if (budgets.length === 0) {
            container.innerHTML = '<p>No hay presupuestos configurados</p>';
            return;
        }
        
        container.innerHTML = '<h3>Presupuestos del Mes</h3>' + budgets.map(budget => `
            <div class="budget-item">
                <div class="budget-info">
                    <strong>${budget.category_id ? 'Categoría ID: ' + budget.category_id : 'Global'}</strong>
                    <p>Monto: ${budget.amount.toFixed(2)}</p>
                    <p>Período: ${budget.month}/${budget.year}</p>
                </div>
                <div class="budget-actions">
                    <button class="btn btn-small btn-secondary" onclick="deleteBudget(${budget.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error cargando presupuestos:', error);
        const container = document.getElementById('budgets-list');
        container.innerHTML = '<p>Error cargando presupuestos</p>';
    }
}

async function deleteBudget(id) {
    if (!confirm('¿Estás seguro de eliminar este presupuesto?')) return;
    
    try {
        await api.delete(`/budgets/${id}`);
        loadBudgets();
        loadBudgetStatus();
    } catch (error) {
        alert('Error al eliminar presupuesto');
    }
}

// Event listener para formulario de presupuesto
document.getElementById('budget-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const categoryValue = document.getElementById('budget-category').value;
    
    const budgetData = {
        amount: parseFloat(document.getElementById('budget-amount').value),
        category_id: categoryValue ? parseInt(categoryValue) : null,
        month: parseInt(document.getElementById('budget-month').value),
        year: parseInt(document.getElementById('budget-year').value)
    };
    
    try {
        await api.post('/budgets/', budgetData);
        e.target.reset();
        initializeBudgetSelects();
        loadBudgets();
        loadBudgetStatus();
        alert('Presupuesto creado exitosamente');
    } catch (error) {
        alert('Error al crear presupuesto: ' + error.message);
    }
});

// Inicializar
if (document.getElementById('budget-form')) {
    initializeBudgetSelects();
    loadBudgetStatus();
    loadBudgets();
}