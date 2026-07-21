// Dijalankan di semua halaman ber-layout base.html (dashboard, transaksi, kategori).
(function () {
  const token = localStorage.getItem('bukukas_token');
  if (!token) {
    window.location.href = '/';
    return;
  }

  const usernameEl = document.getElementById('navUsername');
  if (usernameEl) {
    usernameEl.textContent = localStorage.getItem('bukukas_username') || '';
  }

  // Highlight link nav yang aktif berdasarkan path saat ini.
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach((link) => {
    if (link.getAttribute('href') === path) {
      link.classList.add('active');
    }
  });

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await api.post('auth/logout/');
      } catch (e) {
        // Abaikan error logout, tetap bersihkan sesi lokal.
      }
      localStorage.removeItem('bukukas_token');
      localStorage.removeItem('bukukas_username');
      window.location.href = '/';
    });
  }
})();
