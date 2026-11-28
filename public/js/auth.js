// Auth via backend (Supabase under the hood). Token in localStorage.
const AUTH_KEY = 'dfg_token';
const USER_KEY = 'dfg_user';

function getToken() { return localStorage.getItem(AUTH_KEY); }
function setAuth(token, user) {
  if (token) localStorage.setItem(AUTH_KEY, token);
  else localStorage.removeItem(AUTH_KEY);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
  updateAuthUI();
}
function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(USER_KEY);
  updateAuthUI();
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
}
function isLoggedIn() { return !!getToken(); }

// Patch API to include auth header
const _origRequest = API.request.bind(API);
API.request = async function(path, opts = {}) {
  const token = getToken();
  const headers = Object.assign({}, opts.headers || {});
  if (token) headers['Authorization'] = 'Bearer ' + token;
  if (!headers['Content-Type'] && !(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  return _origRequest(path, Object.assign({}, opts, { headers }));
};

async function syncSession() {
  const token = getToken();
  if (!token) { updateAuthUI(); return; }
  try {
    const data = await API.get('/api/auth/me');
    if (data && data.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
  } catch (e) {
    // token invalid/expired
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(USER_KEY);
  }
  updateAuthUI();
}

function updateAuthUI() {
  const slot = document.getElementById('authSlot');
  if (!slot) return;
  const user = getCurrentUser();
  const token = getToken();
  if (user && token) {
    slot.innerHTML = `
      <span style="color:var(--text-muted);font-size:0.9rem;margin-right:6px">Hi, ${user.name}</span>
      <button class="btn btn-outline btn-sm" id="logoutBtn">Logout</button>
    `;
    const lb = document.getElementById('logoutBtn');
    if (lb) lb.addEventListener('click', async () => { clearAuth(); location.href = '/'; });
  } else {
    slot.innerHTML = `
      <a href="/login.html" class="btn btn-outline btn-sm">Login</a>
      <a href="/signup.html" class="btn btn-gold btn-sm">Sign Up</a>
    `;
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('suName').value.trim();
  const email = document.getElementById('suEmail').value.trim();
  const password = document.getElementById('suPassword').value;
  const confirm = document.getElementById('suConfirm').value;
  const errEl = document.getElementById('suError');
  errEl.textContent = '';
  if (password !== confirm) { errEl.textContent = 'Passwords do not match'; return; }
  try {
    const data = await API.post('/api/auth/signup', { name, email, password });
    setAuth(data.token, data.user);
    location.href = '/account.html';
  } catch (err) {
    errEl.textContent = err.message || 'Signup failed';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('liEmail').value.trim();
  const password = document.getElementById('liPassword').value;
  const errEl = document.getElementById('liError');
  errEl.textContent = '';
  try {
    const data = await API.post('/api/auth/login', { email, password });
    setAuth(data.token, data.user);
    location.href = '/account.html';
  } catch (err) {
    errEl.textContent = err.message || 'Login failed';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  syncSession();
  const sf = document.getElementById('signupForm');
  if (sf) sf.addEventListener('submit', handleSignup);
  const lf = document.getElementById('loginForm');
  if (lf) lf.addEventListener('submit', handleLogin);
});