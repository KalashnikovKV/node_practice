const AUTH_API_URL = '/api/auth';
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

class AuthService {
    constructor() {
        this.token = localStorage.getItem(TOKEN_KEY);
        this.user = this.getUserFromStorage();
    }

    getUserFromStorage() {
        const userStr = localStorage.getItem(USER_KEY);
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    isAuthenticated() {
        if (!this.token) return false;
        return this.validateToken();
    }

    getToken() {
        return this.token;
    }

    getUser() {
        return this.user;
    }

    async register(data) {
        const response = await fetch(`${AUTH_API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorText = await response.text();
            let error;
            try {
                error = JSON.parse(errorText);
            } catch (e) {
                throw new Error(errorText || 'Ошибка регистрации');
            }
            throw new Error(error.message || error.error || 'Ошибка регистрации');
        }

        const result = await response.json();
        this.setAuth(result.token, result.user);
        return result;
    }

    async login(data) {
        const response = await fetch(`${AUTH_API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorText = await response.text();
            let error;
            try {
                error = JSON.parse(errorText);
            } catch (e) {
                throw new Error(errorText || 'Ошибка входа');
            }
            throw new Error(error.message || error.error || 'Ошибка входа');
        }

        const result = await response.json();
        this.setAuth(result.token, result.user);
        return result;
    }

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        this.updateAuthUI();
        window.location.reload();
    }

    setAuth(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.updateAuthUI();
    }

    getAuthHeaders() {
        if (!this.token) {
            return { 'Content-Type': 'application/json' };
        }
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
        };
    }

    updateAuthUI() {
        const authSection = document.getElementById('auth-section');
        const userInfo = document.getElementById('user-info');
        const logoutBtn = document.getElementById('logout-btn');
        const loginBtn = document.getElementById('login-btn');

        if (!authSection || !userInfo || !logoutBtn || !loginBtn) {
            return;
        }

        if (this.isAuthenticated()) {
            const user = this.getUser();
            const roleName = this.getRoleNameFromToken();
            const roleDisplay = roleName ? roleName.charAt(0).toUpperCase() + roleName.slice(1) : '';
            userInfo.textContent = `${user.name} ${user.surname}${roleDisplay ? ` (${roleDisplay})` : ''}`;
            loginBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';
            authSection.style.display = 'block';
        } else {
            loginBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
            authSection.style.display = 'none';
        }
    }

    getRoleNameFromToken() {
        if (!this.token) return null;
        try {
            const payload = JSON.parse(atob(this.token.split('.')[1]));
            return payload.roleName || null;
        } catch (e) {
            return null;
        }
    }

    validateToken() {
        if (!this.token) return false;
        try {
            const payload = JSON.parse(atob(this.token.split('.')[1]));
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            if (payload.roleId && !uuidRegex.test(payload.roleId)) {
                this.logout();
                return false;
            }
            return true;
        } catch (e) {
            this.logout();
            return false;
        }
    }
}

const authService = new AuthService();

window.authService = authService;

function showAuthModal(mode = 'login') {
    const modal = document.getElementById('auth-modal');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (mode === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }

    modal.style.display = 'flex';
}

function hideAuthModal() {
    document.getElementById('auth-modal').style.display = 'none';
}

function setupAuthForms() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        try {
            await authService.login({ email, password });
            hideAuthModal();
            window.location.reload();
        } catch (error) {
            alert('Ошибка входа: ' + error.message);
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value.trim();
        const surname = document.getElementById('register-surname').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const roleName = document.getElementById('register-role').value;

        try {
            await authService.register({ name, surname, email, password, roleName });
            hideAuthModal();
            window.location.reload();
        } catch (error) {
            alert('Ошибка регистрации: ' + error.message);
        }
    });

    loginTab.addEventListener('click', () => showAuthModal('login'));
    registerTab.addEventListener('click', () => showAuthModal('register'));

    document.getElementById('auth-modal-close').addEventListener('click', hideAuthModal);
    document.getElementById('auth-modal').addEventListener('click', (e) => {
        if (e.target.id === 'auth-modal') {
            hideAuthModal();
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupAuthForms();
    authService.updateAuthUI();

    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => showAuthModal('login'));
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите выйти?')) {
                authService.logout();
            }
        });
    }
});

window.showAuthModal = showAuthModal;
