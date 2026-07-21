// Wrapper Axios terpusat untuk semua panggilan ke REST API Django.
const api = axios.create({
  baseURL: '/api/',
});

// Sisipkan token auth di setiap request jika sudah login.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bukukas_token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Jika token invalid/expired, lempar kembali ke halaman login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('bukukas_token');
      localStorage.removeItem('bukukas_username');
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

function formatRupiah(value) {
  const num = Number(value) || 0;
  return 'Rp ' + num.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = 'toast show' + (isError ? ' error' : '');
  setTimeout(() => { toast.className = 'toast'; }, 2800);
}
