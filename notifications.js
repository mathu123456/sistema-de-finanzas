let notificationInterval = null;

async function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
}

function showBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: '/favicon.ico',
            badge: '/favicon.ico'
        });
    }
}

async function checkNotifications() {
    try {
        const response = await api.get('/notifications/check');
        
        if (!response.enabled || !response.in_active_hours) {
            return;
        }
        
        if (response.alerts && response.alerts.length > 0) {
            response.alerts.forEach(alert => {
                showBrowserNotification(
                    'Finanzas Personales',
                    alert.message
                );
            });
        }
    } catch (error) {
        console.error('Error verificando notificaciones:', error);
    }
}

async function startNotificationService() {
    // Solicitar permisos
    await requestNotificationPermission();
    
    // Obtener configuración del usuario
    try {
        const settings = await api.get('/users/settings');
        
        if (settings.alerts_enabled) {
            // Verificar inmediatamente
            checkNotifications();
            
            // Configurar intervalo según frecuencia
            const frequencyMs = settings.alert_frequency_minutes * 60 * 1000;
            
            if (notificationInterval) {
                clearInterval(notificationInterval);
            }
            
            notificationInterval = setInterval(checkNotifications, frequencyMs);
            
            console.log(`Servicio de notificaciones iniciado (cada ${settings.alert_frequency_minutes} minutos)`);
        }
    } catch (error) {
        console.error('Error iniciando servicio de notificaciones:', error);
    }
}

function stopNotificationService() {
    if (notificationInterval) {
        clearInterval(notificationInterval);
        notificationInterval = null;
        console.log('Servicio de notificaciones detenido');
    }
}

// Configuración de usuario
async function loadUserSettings() {
    try {
        const user = await api.get('/users/me');
        const settings = await api.get('/users/settings');
        
        document.getElementById('settings-currency').value = user.currency;
        document.getElementById('settings-daily-limit').value = user.daily_limit;
        
        document.getElementById('alerts-enabled').checked = settings.alerts_enabled;
        document.getElementById('alert-frequency').value = settings.alert_frequency_minutes;
        document.getElementById('alert-start').value = settings.alert_start_hour;
        document.getElementById('alert-end').value = settings.alert_end_hour;
    } catch (error) {
        console.error('Error cargando configuración:', error);
        // Set defaults
        document.getElementById('settings-currency').value = 'USD';
        document.getElementById('settings-daily-limit').value = '';
        document.getElementById('alerts-enabled').checked = true;
        document.getElementById('alert-frequency').value = 150;
        document.getElementById('alert-start').value = 8;
        document.getElementById('alert-end').value = 22;
    }
}

// Event listener para configuración de usuario
document.getElementById('user-settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        username: (await api.get('/users/me')).username,
        email: (await api.get('/users/me')).email,
        currency: document.getElementById('settings-currency').value,
        daily_limit: parseFloat(document.getElementById('settings-daily-limit').value) || 0
    };
    
    try {
        await api.put('/users/me', userData);
        alert('Configuración actualizada');
        loadCurrencies();
    } catch (error) {
        alert('Error al actualizar configuración');
    }
});

// Event listener para configuración de alertas
document.getElementById('alerts-settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const settingsData = {
        alerts_enabled: document.getElementById('alerts-enabled').checked,
        alert_frequency_minutes: parseInt(document.getElementById('alert-frequency').value),
        alert_start_hour: parseInt(document.getElementById('alert-start').value),
        alert_end_hour: parseInt(document.getElementById('alert-end').value)
    };
    
    try {
        await api.put('/users/settings', settingsData);
        alert('Configuración de alertas actualizada');
        
        // Reiniciar servicio de notificaciones
        stopNotificationService();
        if (settingsData.alerts_enabled) {
            startNotificationService();
        }
    } catch (error) {
        alert('Error al actualizar configuración de alertas');
    }
});

// Gestión de categorías
async function loadCategoriesSettings() {
    try {
        const categories = await api.get('/categories/');
        const container = document.getElementById('categories-list');
        
        container.innerHTML = categories.map(cat => `
            <div class="category-item">
                <span>${cat.name}</span>
                <button class="btn btn-small btn-secondary" onclick="deleteCategory(${cat.id})">Eliminar</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error cargando categorías:', error);
        const container = document.getElementById('categories-list');
        container.innerHTML = '<p>Error cargando categorías</p>';
    }
}

async function deleteCategory(id) {
    if (!confirm('¿Estás seguro de eliminar esta categoría?')) return;
    
    try {
        await api.delete(`/categories/${id}`);
        loadCategoriesSettings();
        loadCategories();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

document.getElementById('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const categoryData = {
        name: document.getElementById('new-category').value
    };
    
    try {
        await api.post('/categories/', categoryData);
        e.target.reset();
        loadCategoriesSettings();
        loadCategories();
        alert('Categoría creada');
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Inicializar
if (document.getElementById('user-settings-form')) {
    loadUserSettings();
    loadCategoriesSettings();
    
    // Iniciar servicio de notificaciones si está en el dashboard
    if (auth.isAuthenticated()) {
        startNotificationService();
    }
}

// Detener notificaciones al cerrar la página
window.addEventListener('beforeunload', () => {
    stopNotificationService();
});