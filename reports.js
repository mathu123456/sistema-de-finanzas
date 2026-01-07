async function loadComparativeReport() {
    try {
        const report = await api.get('/reports/comparative');
        const container = document.getElementById('comparative-report');
        
        const diffSign = report.difference_absolute >= 0 ? '+' : '';
        const diffColor = report.difference_absolute >= 0 ? 'red' : 'green';
        
        container.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div>
                    <h4>Mes Actual</h4>
                    <p style="font-size: 1.5rem; font-weight: bold;">${report.current_month_total.toFixed(2)}</p>
                </div>
                <div>
                    <h4>Mes Anterior</h4>
                    <p style="font-size: 1.5rem;">${report.previous_month_total.toFixed(2)}</p>
                </div>
            </div>
            <hr style="margin: 20px 0;">
            <div>
                <h4>Comparación</h4>
                <p>Diferencia: <strong style="color: ${diffColor}">${diffSign}${report.difference_absolute.toFixed(2)}</strong> (${diffSign}${report.difference_percentage.toFixed(1)}%)</p>
                <p>Promedio últimos 3 meses: <strong>${report.average_last_3_months.toFixed(2)}</strong></p>
                <p>Diferencia vs promedio: <strong>${diffSign}${report.difference_vs_average.toFixed(2)}</strong></p>
            </div>
            <hr style="margin: 20px 0;">
            <div>
                ${report.difference_percentage < 0 
                    ? `<p style="color: green;">✅ Este mes gastaste ${Math.abs(report.difference_percentage).toFixed(1)}% menos que el mes anterior</p>`
                    : `<p style="color: red;">⚠️ Este mes gastaste ${report.difference_percentage.toFixed(1)}% más que el mes anterior</p>`
                }
            </div>
        `;
    } catch (error) {
        console.error('Error cargando reporte comparativo:', error);
        const container = document.getElementById('comparative-report');
        container.innerHTML = '<p>Error cargando reporte comparativo</p>';
    }
}

async function loadCategorySummary() {
    try {
        const now = new Date();
        const summary = await api.get(`/reports/categories?month=${now.getMonth() + 1}&year=${now.getFullYear()}`);
        const container = document.getElementById('category-summary');
        
        if (summary.length === 0) {
            container.innerHTML = '<p>No hay gastos este mes</p>';
            return;
        }
        
        const total = summary.reduce((sum, cat) => sum + cat.total, 0);
        
        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 2px solid #ddd;">
                        <th style="text-align: left; padding: 10px;">Categoría</th>
                        <th style="text-align: right; padding: 10px;">Monto</th>
                        <th style="text-align: right; padding: 10px;">%</th>
                    </tr>
                </thead>
                <tbody>
                    ${summary.map(cat => `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 10px;">${cat.category_name}</td>
                            <td style="text-align: right; padding: 10px;">${cat.total.toFixed(2)}</td>
                            <td style="text-align: right; padding: 10px;">${cat.percentage.toFixed(1)}%</td>
                        </tr>
                    `).join('')}
                    <tr style="font-weight: bold; border-top: 2px solid #ddd;">
                        <td style="padding: 10px;">TOTAL</td>
                        <td style="text-align: right; padding: 10px;">${total.toFixed(2)}</td>
                        <td style="text-align: right; padding: 10px;">100%</td>
                    </tr>
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error cargando resumen por categoría:', error);
        const container = document.getElementById('category-summary');
        container.innerHTML = '<p>Error cargando resumen por categoría</p>';
    }
}

// Event listeners para exportación
document.getElementById('export-pdf').addEventListener('click', async () => {
    const startDate = document.getElementById('export-start').value;
    const endDate = document.getElementById('export-end').value;
    
    let url = '/reports/export/pdf';
    const params = [];
    if (startDate) params.push(`start_date=${startDate}`);
    if (endDate) params.push(`end_date=${endDate}`);
    if (params.length > 0) url += '?' + params.join('&');
    
    try {
        const filename = `reporte_${startDate || 'inicio'}_${endDate || 'fin'}.pdf`;
        await api.downloadFile(url, filename);
    } catch (error) {
        alert('Error al exportar PDF');
    }
});

document.getElementById('export-excel').addEventListener('click', async () => {
    const startDate = document.getElementById('export-start').value;
    const endDate = document.getElementById('export-end').value;
    
    let url = '/reports/export/excel';
    const params = [];
    if (startDate) params.push(`start_date=${startDate}`);
    if (endDate) params.push(`end_date=${endDate}`);
    if (params.length > 0) url += '?' + params.join('&');
    
    try {
        const filename = `gastos_${startDate || 'inicio'}_${endDate || 'fin'}.xlsx`;
        await api.downloadFile(url, filename);
    } catch (error) {
        alert('Error al exportar Excel');
    }
});

// Inicializar fechas por defecto
const now = new Date();
const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
document.getElementById('export-start').valueAsDate = firstDay;
document.getElementById('export-end').valueAsDate = now;

// Cargar reportes
if (document.getElementById('comparative-report')) {
    loadComparativeReport();
    loadCategorySummary();
}