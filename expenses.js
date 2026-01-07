// Cargar monedas
const currencies = [
    'USD', 'EUR', 'GBP', 'JPY', 'MXN', 'ARS', 'COP', 'CLP', 'BRL', 'CAD',
    'AUD', 'CHF', 'CNY', 'INR', 'RUB', 'ZAR', 'KRW', 'SGD', 'HKD', 'NOK',
    'SEK', 'DKK', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'NZD', 'TRY', 'SAR'
];

async function loadCurrencies() {
    try {
        const user = await api.get('/users/me');
        
        const currencySelect = document.getElementById('currency');
        const settingsCurrencySelect = document.getElementById('settings-currency');
        
        currencies.forEach(curr => {
            const option1 = document.createElement('option');
            option1.value = curr;
            option1.textContent = curr;
            if (curr === user.currency) option1.selected = true;
            currencySelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = curr;
            option2.textContent = curr;
            if (curr === user.currency) option2.selected = true;
            settingsCurrencySelect.appendChild(option2);
        });
    } catch (error) {
        console.error('Error cargando monedas:', error);
        // Set default USD
        const currencySelect = document.getElementById('currency');
        const settingsCurrencySelect = document.getElementById('settings-currency');
        
        currencies.forEach(curr => {
            const option1 = document.createElement('option');
            option1.value = curr;
            option1.textContent = curr;
            if (curr === 'USD') option1.selected = true;
            currencySelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = curr;
            option2.textContent = curr;
            if (curr === 'USD') option2.selected = true;
            settingsCurrencySelect.appendChild(option2);
        });
    }
}

async function loadCategories() {
    try {
        const categories = await api.get('/categories/');
        const categorySelect = document.getElementById('category');
        const budgetCategorySelect = document.getElementById('budget-category');
        
        categorySelect.innerHTML = '';
        budgetCategorySelect.innerHTML = '<option value="">Global (Todo)</option>';
        
        categories.forEach(cat => {
            const option1 = document.createElement('option');
            option1.value = cat.id;
            option1.textContent = cat.name;
            categorySelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = cat.id;
            option2.textContent = cat.name;
            budgetCategorySelect.appendChild(option2);
        });
    } catch (error) {
        console.error('Error cargando categorías:', error);
        const categorySelect = document.getElementById('category');
        const budgetCategorySelect = document.getElementById('budget-category');
        categorySelect.innerHTML = '<option value="">Error cargando categorías</option>';
        budgetCategorySelect.innerHTML = '<option value="">Global (Todo)</option><option value="">Error cargando categorías</option>';
    }
}

async function loadTodaySummary() {
    try {
        const summary = await api.get('/expenses/today/summary');
        const summaryDiv = document.getElementById('today-summary');
        
        summaryDiv.innerHTML = `
            <p class="summary-amount">${summary.currency} ${summary.total.toFixed(2)}</p>
            <p>${summary.expenses_count} transacciones hoy</p>
        `;
    } catch (error) {
        console.error('Error cargando resumen:', error);
        const summaryDiv = document.getElementById('today-summary');
        summaryDiv.innerHTML = `
            <p class="summary-amount">0.00</p>
            <p>0 transacciones hoy</p>
        `;
    }
}

async function loadExpenses() {
    try {
        const expenses = await api.get('/expenses/?limit=50');
        const container = document.getElementById('expenses-container');
        
        if (expenses.length === 0) {
            container.innerHTML = '<p>No hay gastos registrados</p>';
            return;
        }
        
        container.innerHTML = expenses.map(exp => `
            <div class="expense-item">
                <div class="expense-info">
                    <strong>${exp.currency} ${exp.amount.toFixed(2)}</strong>
                    <p>${new Date(exp.date).toLocaleString()}</p>
                    <small>${exp.note || 'Sin nota'}</small>
                </div>
                <div class="expense-actions">
                    <button class="btn btn-small btn-secondary" onclick="deleteExpense(${exp.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error cargando gastos:', error);
        const container = document.getElementById('expenses-container');
        container.innerHTML = '<p>Error cargando gastos</p>';
    }
}

async function deleteExpense(id) {
    if (!confirm('¿Estás seguro de eliminar este gasto?')) return;
    
    try {
        await api.delete(`/expenses/${id}`);
        loadExpenses();
        loadTodaySummary();
    } catch (error) {
        alert('Error al eliminar gasto');
    }
}

// Event listeners
document.getElementById('expense-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const expenseData = {
        amount: parseFloat(document.getElementById('amount').value),
        currency: document.getElementById('currency').value,
        category_id: parseInt(document.getElementById('category').value),
        note: document.getElementById('note').value || null,
        date: new Date().toISOString()
    };
    
    try {
        await api.post('/expenses/', expenseData);
        e.target.reset();
        loadExpenses();
        loadTodaySummary();
        alert('Gasto registrado exitosamente');
    } catch (error) {
        alert('Error al registrar gasto: ' + error.message);
    }
});

document.getElementById('filter-btn').addEventListener('click', async () => {
    const startDate = document.getElementById('filter-start').value;
    const endDate = document.getElementById('filter-end').value;
    
    let url = '/expenses/?limit=100';
    if (startDate) url += `&start_date=${startDate}`;
    if (endDate) url += `&end_date=${endDate}`;
    
    try {
        const expenses = await api.get(url);
        const container = document.getElementById('expenses-container');
        
        if (expenses.length === 0) {
            container.innerHTML = '<p>No hay gastos en este período</p>';
            return;
        }
        
        container.innerHTML = expenses.map(exp => `
            <div class="expense-item">
                <div class="expense-info">
                    <strong>${exp.currency} ${exp.amount.toFixed(2)}</strong>
                    <p>${new Date(exp.date).toLocaleString()}</p>
                    <small>${exp.note || 'Sin nota'}</small>
                </div>
                <div class="expense-actions">
                    <button class="btn btn-small btn-secondary" onclick="deleteExpense(${exp.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error al filtrar gastos:', error);
        const container = document.getElementById('expenses-container');
        container.innerHTML = '<p>Error filtrando gastos</p>';
    }
});

// Inicializar
if (document.getElementById('expense-form')) {
    loadCurrencies();
    loadCategories();
    loadTodaySummary();
    loadExpenses();
}