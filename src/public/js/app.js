const API_URL = '/api/students';

function initApp() {
    if (!window.authService) {
        setTimeout(initApp, 50);
        return;
    }
    
    if (!window.authService.isAuthenticated()) {
        showAuthRequired();
        return;
    }
    
    loadStudents();
    loadStats();
    loadBackupStatus();
    setupFormHandler();
}

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function showAuthRequired() {
    const content = document.querySelector('.content');
    if (content) {
        content.innerHTML = `
            <div class="card" style="text-align: center; padding: 40px;">
                <h2>Требуется авторизация</h2>
                <p>Для работы с системой управления студентами необходимо войти в систему.</p>
                <button class="btn btn-primary" onclick="showAuthModal('login')" style="margin-top: 20px;">
                    Войти или Зарегистрироваться
                </button>
            </div>
        `;
    }
}

function setupFormHandler() {
    const form = document.getElementById('student-form');
    form.addEventListener('submit', handleFormSubmit);
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('student-id').value;
    const nameInput = document.getElementById('student-name');
    const ageInput = document.getElementById('student-age');
    const groupInput = document.getElementById('student-group');
    
    const name = nameInput.value.trim();
    const ageStr = ageInput.value.trim();
    const group = groupInput.value.trim();
    
    if (!name || name.length === 0) {
        showError('Имя не может быть пустым');
        return;
    }
    
    const age = parseInt(ageStr, 10);
    if (isNaN(age) || age < 1 || age > 150) {
        showError('Возраст должен быть числом от 1 до 150');
        return;
    }
    
    if (!group || group.length === 0) {
        showError('Группа не может быть пустой');
        return;
    }
    
    const studentData = {
        name: name,
        age: Number(age),
        group: group
    };
    
    if (typeof studentData.age !== 'number' || isNaN(studentData.age)) {
        showError('Ошибка: возраст должен быть числом');
        return;
    }
    
    try {
        if (id) {
            await updateStudent(id, studentData);
        } else {
            await createStudent(studentData);
        }
        
        resetForm();
        loadStudents();
        loadStats();
    } catch (error) {
        showError('Ошибка: ' + error.message);
    }
}

async function createStudent(data) {
    if (!window.authService || !window.authService.isAuthenticated()) {
        throw new Error('Требуется авторизация');
    }

    const normalizedData = {
        ...data,
        age: typeof data.age === 'string' ? parseInt(data.age, 10) : Number(data.age),
        userId: window.authService.getUser().id
    };
    
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: window.authService.getAuthHeaders(),
        body: JSON.stringify(normalizedData)
    });
    
    if (!response.ok) {
        const error = await response.json();
        if (response.status === 401) {
            window.authService.logout();
            throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
        }
        throw new Error(error.details || error.message || error.error || 'Ошибка создания студента');
    }
    
    return response.json();
}

async function updateStudent(id, data) {
    if (!window.authService || !window.authService.isAuthenticated()) {
        throw new Error('Требуется авторизация');
    }

    const normalizedData = {
        ...data,
        age: typeof data.age === 'string' ? parseInt(data.age, 10) : Number(data.age)
    };
    
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: window.authService.getAuthHeaders(),
        body: JSON.stringify(normalizedData)
    });
    
    if (!response.ok) {
        const error = await response.json();
        if (response.status === 401) {
            window.authService.logout();
            throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
        }
        throw new Error(error.details || error.message || error.error || 'Ошибка обновления студента');
    }
    
    return response.json();
}

async function loadStudents() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            showAuthRequired();
            return;
        }

        const response = await fetch(API_URL, {
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                showAuthRequired();
                return;
            }
            throw new Error('Ошибка загрузки студентов');
        }
        
        const students = await response.json();
        renderStudentsList(students);
    } catch (error) {
        showErrorInList('Ошибка загрузки: ' + error.message);
    }
}

function renderStudentsList(students) {
    const listDiv = document.getElementById('students-list');
    
    if (students.length === 0) {
        listDiv.innerHTML = '<p class="text-muted">Студенты не найдены. Добавьте первого студента.</p>';
        return;
    }
    
    listDiv.innerHTML = `
        <table class="students-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Имя</th>
                    <th>Возраст</th>
                    <th>Группа</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
                ${students.map(student => `
                    <tr>
                        <td>${escapeHtml(student.id)}</td>
                        <td>${escapeHtml(student.name)}</td>
                        <td>${student.age}</td>
                        <td>${escapeHtml(String(student.group))}</td>
                        <td>
                            <div class="table-actions">
                                <button class="btn btn-success" 
                                        onclick="editStudent('${escapeHtml(student.id)}', '${escapeHtml(student.name)}', ${student.age}, '${escapeHtml(String(student.group))}')">
                                    Редактировать
                                </button>
                                <button class="btn btn-danger" 
                                        onclick="deleteStudent('${escapeHtml(student.id)}')">
                                    Удалить
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function loadStats() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            return;
        }

        const headers = window.authService.getAuthHeaders();
        const [statsResponse, studentsResponse] = await Promise.all([
            fetch(`${API_URL}/average-age`, { headers }),
            fetch(API_URL, { headers })
        ]);
        
        if (!statsResponse.ok || !studentsResponse.ok) {
            if (statsResponse.status === 401 || studentsResponse.status === 401) {
                window.authService.logout();
                showAuthRequired();
                return;
            }
            throw new Error('Ошибка загрузки статистики');
        }
        
        const statsData = await statsResponse.json();
        const students = await studentsResponse.json();
        
        renderStats(students.length, statsData.averageAge);
    } catch (error) {
        showErrorInStats('Ошибка загрузки статистики');
    }
}

function renderStats(total, averageAge) {
    const statsDiv = document.getElementById('stats');
    statsDiv.innerHTML = `
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-label">Всего студентов</div>
                <div class="stat-value highlight">${total}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">Средний возраст</div>
                <div class="stat-value highlight">${averageAge ? averageAge.toFixed(1) : 0}</div>
            </div>
        </div>
    `;
}

function editStudent(id, name, age, group) {
    document.getElementById('student-id').value = id;
    document.getElementById('student-name').value = name;
    document.getElementById('student-age').value = age;
    document.getElementById('student-group').value = group;
    document.getElementById('form-title').textContent = 'Редактировать студента';
    document.getElementById('submit-btn').textContent = 'Сохранить';
    document.getElementById('cancel-btn').classList.remove('hidden');
    
    document.getElementById('student-form').scrollIntoView({ behavior: 'smooth' });
}

async function deleteStudent(id) {
    if (!confirm('Вы уверены, что хотите удалить этого студента?')) {
        return;
    }
    
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            throw new Error('Требуется авторизация');
        }

        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            throw new Error('Ошибка удаления студента');
        }
        
        loadStudents();
        loadStats();
    } catch (error) {
        showError('Ошибка удаления: ' + error.message);
    }
}

function resetForm() {
    document.getElementById('student-form').reset();
    document.getElementById('student-id').value = '';
    document.getElementById('form-title').textContent = 'Добавить студента';
    document.getElementById('submit-btn').textContent = 'Добавить';
    document.getElementById('cancel-btn').classList.add('hidden');
}

async function loadBackupStatus() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            return;
        }

        const response = await fetch('/api/backup/status', {
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                showAuthRequired();
                return;
            }
            throw new Error('Ошибка загрузки статуса бэкапа');
        }
        
        const data = await response.json();
        renderBackupStatus(data);
    } catch (error) {
        showErrorInBackup('Ошибка загрузки: ' + error.message);
    }
}

function renderBackupStatus(data) {
    const statusDiv = document.getElementById('backup-status');
    const startBtn = document.getElementById('backup-start-btn');
    const stopBtn = document.getElementById('backup-stop-btn');
    
    const status = data.status;
    const isRunning = status.running;
    
    let latestBackupDate = '';
    if (data.latestBackup) {
        try {
            const fileName = data.latestBackup.replace('.backup.json', '');
            const dateStr = fileName.replace(/(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/, '$1T$2:$3:$4.$5Z');
            const date = new Date(dateStr);
            latestBackupDate = date.toLocaleString('ru-RU');
        } catch (e) {
            latestBackupDate = data.latestBackup;
        }
    }
    
    statusDiv.innerHTML = `
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-label">Статус</div>
                <div class="stat-value">
                    <span class="${isRunning ? 'status-running' : 'status-stopped'}">${isRunning ? 'Запущен' : 'Остановлен'}</span>
                </div>
            </div>
            <div class="stat-item">
                <div class="stat-label">Интервал</div>
                <div class="stat-value">${status.intervalMs / 1000} сек</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">Файлов бэкапа</div>
                <div class="stat-value highlight">${data.backupFilesCount}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">Последний бэкап</div>
                <div class="stat-value" style="font-size: 0.9rem;">${latestBackupDate || 'нет'}</div>
            </div>
        </div>
        ${status.isBackupInProgress ? '<p class="backup-progress" style="margin-top: 12px; text-align: center;">Бэкап выполняется...</p>' : ''}
    `;
    
    startBtn.disabled = isRunning;
    stopBtn.disabled = !isRunning;
}

async function createBackup() {
    if (!window.authService || !window.authService.isAuthenticated()) {
        showError('Требуется авторизация');
        return;
    }

    const btn = document.getElementById('backup-create-btn');
    const originalText = btn.textContent;
    
    try {
        btn.disabled = true;
        btn.textContent = 'Создание...';
        
        const response = await fetch('/api/backup/create', {
            method: 'POST',
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            const error = await response.json();
            throw new Error(error.message || error.error || 'Ошибка создания бэкапа');
        }
        
        await loadBackupStatus();
        await loadBackupList();
        showError('Бэкап создан успешно!');
    } catch (error) {
        showError('Ошибка создания бэкапа: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}

async function startBackup() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            showError('Требуется авторизация');
            return;
        }

        const response = await fetch('/api/backup/start', {
            method: 'POST',
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            const error = await response.json();
            throw new Error(error.message || 'Ошибка запуска бэкапа');
        }
        
        const data = await response.json();
        renderBackupStatus(data);
        showError('Бэкап запущен');
    } catch (error) {
        showError('Ошибка запуска бэкапа: ' + error.message);
    }
}

async function stopBackup() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            showError('Требуется авторизация');
            return;
        }

        const response = await fetch('/api/backup/stop', {
            method: 'POST',
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            const error = await response.json();
            throw new Error(error.message || 'Ошибка остановки бэкапа');
        }
        
        const data = await response.json();
        renderBackupStatus(data);
        showSuccess('Бэкап остановлен');
    } catch (error) {
        showError('Ошибка остановки бэкапа: ' + error.message);
    }
}

function showErrorInBackup(message) {
    document.getElementById('backup-status').innerHTML = 
        `<p class="text-error">${escapeHtml(message)}</p>`;
}

function showSuccess(message) {
    alert(message);
}

async function loadBackupList() {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            return;
        }

        const response = await fetch('/api/backup/list', {
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                showAuthRequired();
                return;
            }
            throw new Error('Ошибка загрузки списка бэкапов');
        }
        
        const data = await response.json();
        renderBackupList(data.backups);
    } catch (error) {
        showErrorInBackup('Ошибка загрузки списка: ' + error.message);
    }
}

function renderBackupList(backups) {
    const listDiv = document.getElementById('backup-list');
    
    if (backups.length === 0) {
        listDiv.innerHTML = '<p class="text-muted">Бэкапы не найдены</p>';
        return;
    }
    
    listDiv.innerHTML = `
        <div class="backup-files-list">
            ${backups.map(backup => {
                const date = new Date(backup.date).toLocaleString('ru-RU');
                const sizeKB = (backup.size / 1024).toFixed(2);
                return `
                    <div class="backup-file-item">
                        <div class="backup-file-info">
                            <strong>${escapeHtml(backup.fileName)}</strong>
                            <span class="backup-file-meta">${date} (${sizeKB} KB)</span>
                        </div>
                        <div class="backup-file-actions">
                            <button class="btn btn-success" onclick="viewBackupContent('${escapeHtml(backup.fileName)}')" style="padding: 5px 10px; font-size: 12px; margin-right: 5px;">
                                Просмотреть
                            </button>
                            <button class="btn btn-danger" onclick="deleteBackup('${escapeHtml(backup.fileName)}')" style="padding: 5px 10px; font-size: 12px;">
                                Удалить
                            </button>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
        <div id="backup-content-view" style="margin-top: 15px;"></div>
    `;
}

async function viewBackupContent(fileName) {
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            showError('Требуется авторизация');
            return;
        }

        const response = await fetch(`/api/backup/content/${encodeURIComponent(fileName)}`, {
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            throw new Error('Ошибка загрузки содержимого бэкапа');
        }
        
        const data = await response.json();
        renderBackupContent(data);
    } catch (error) {
        showError('Ошибка загрузки содержимого: ' + error.message);
    }
}

async function deleteBackup(fileName) {
    if (!confirm(`Вы уверены, что хотите удалить бэкап "${fileName}"?`)) {
        return;
    }
    
    try {
        if (!window.authService || !window.authService.isAuthenticated()) {
            showError('Требуется авторизация');
            return;
        }

        const response = await fetch(`/api/backup/${encodeURIComponent(fileName)}`, {
            method: 'DELETE',
            headers: window.authService.getAuthHeaders()
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                window.authService.logout();
                throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
            }
            const error = await response.json();
            throw new Error(error.message || error.error || 'Ошибка удаления бэкапа');
        }
        
        await loadBackupList();
        await loadBackupStatus();
        showError('Бэкап удален успешно!');
    } catch (error) {
        showError('Ошибка удаления бэкапа: ' + error.message);
    }
}

function renderBackupContent(data) {
    const contentDiv = document.getElementById('backup-content-view');
    
    if (!data.content || !Array.isArray(data.content)) {
        contentDiv.innerHTML = '<p class="text-error">Некорректное содержимое бэкапа</p>';
        return;
    }
    
    contentDiv.innerHTML = `
        <div class="backup-content-card">
            <h4>Содержимое: ${escapeHtml(data.fileName)}</h4>
            <p><strong>Количество студентов:</strong> ${data.content.length}</p>
            <div class="backup-content-table">
                <table class="students-table" style="font-size: 12px;">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Имя</th>
                            <th>Возраст</th>
                            <th>Группа</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.content.map(student => `
                            <tr>
                                <td>${escapeHtml(student.id)}</td>
                                <td>${escapeHtml(student.name)}</td>
                                <td>${student.age}</td>
                                <td>${escapeHtml(String(student.group))}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <button class="btn btn-secondary" onclick="document.getElementById('backup-content-view').innerHTML = ''" style="margin-top: 10px; width: 100%;">
                Закрыть
            </button>
        </div>
    `;
    
    contentDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.loadStudents = loadStudents;
window.resetForm = resetForm;
window.loadBackupStatus = loadBackupStatus;
window.createBackup = createBackup;
window.startBackup = startBackup;
window.stopBackup = stopBackup;
window.loadBackupList = loadBackupList;
window.viewBackupContent = viewBackupContent;
window.deleteBackup = deleteBackup;

function showError(message) {
    alert(message);
}

function showErrorInList(message) {
    document.getElementById('students-list').innerHTML = 
        `<p class="text-error">${escapeHtml(message)}</p>`;
}

function showErrorInStats(message) {
    document.getElementById('stats').innerHTML = 
        `<p class="text-error">${escapeHtml(message)}</p>`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
