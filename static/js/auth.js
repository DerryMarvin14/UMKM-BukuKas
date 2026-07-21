// Jika sudah login, langsung lempar ke dashboard.
if (localStorage.getItem('bukukas_token')) {
  window.location.href = '/dashboard/';
}

// Toggle tab Masuk / Daftar.
const tabBtns = document.querySelectorAll('.tab-btn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (btn.dataset.tab === 'login') {
      loginForm.classList.remove('hidden');
      registerForm.classList.add('hidden');
    } else {
      registerForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
    }
  });
});

function saveSessionAndRedirect(data) {
  localStorage.setItem('bukukas_token', data.token);
  localStorage.setItem('bukukas_username', data.username);
  window.location.href = '/dashboard/';
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('loginError');
  errorEl.textContent = '';
  const formData = new FormData(loginForm);
  try {
    const res = await api.post('auth/login/', {
      username: formData.get('username'),
      password: formData.get('password'),
    });
    saveSessionAndRedirect(res.data);
  } catch (err) {
    errorEl.textContent = err.response?.data?.detail || 'Gagal masuk. Coba lagi.';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('registerError');
  errorEl.textContent = '';
  const formData = new FormData(registerForm);
  try {
    const res = await api.post('auth/register/', {
      username: formData.get('username'),
      email: formData.get('email'),
      password: formData.get('password'),
    });
    saveSessionAndRedirect(res.data);
  } catch (err) {
    const data = err.response?.data;
    const msg = data ? Object.values(data).flat().join(' ') : 'Gagal mendaftar. Coba lagi.';
    errorEl.textContent = msg;
  }
});
