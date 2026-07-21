async function loadCategories() {
  const incomeList = document.getElementById('incomeCatList');
  const expenseList = document.getElementById('expenseCatList');
  incomeList.innerHTML = '<p class="empty-hint">Memuat…</p>';
  expenseList.innerHTML = '<p class="empty-hint">Memuat…</p>';

  try {
    const res = await api.get('categories/');
    const items = res.data.results || res.data;
    const income = items.filter((c) => c.type === 'income');
    const expense = items.filter((c) => c.type === 'expense');

    incomeList.innerHTML = income.length
      ? income.map(renderChip).join('')
      : '<p class="empty-hint">Belum ada kategori pemasukan.</p>';

    expenseList.innerHTML = expense.length
      ? expense.map(renderChip).join('')
      : '<p class="empty-hint">Belum ada kategori pengeluaran.</p>';
  } catch (err) {
    showToast('Gagal memuat kategori.', true);
  }
}

function renderChip(cat) {
  return `
    <div class="category-chip">
      <span>${cat.name}</span>
      <button class="icon-btn" onclick="deleteCategory(${cat.id})">Hapus</button>
    </div>
  `;
}

async function deleteCategory(id) {
  if (!confirm('Hapus kategori ini? Transaksi terkait tidak akan terhapus.')) return;
  try {
    await api.delete(`categories/${id}/`);
    showToast('Kategori dihapus.');
    loadCategories();
  } catch (err) {
    showToast('Gagal menghapus kategori.', true);
  }
}

// ---------- Modal ----------

const catModal = document.getElementById('catModal');
const catForm = document.getElementById('catForm');

document.getElementById('newCatBtn').addEventListener('click', () => {
  document.getElementById('catFormError').textContent = '';
  catForm.reset();
  catModal.classList.remove('hidden');
});

document.getElementById('catCancelBtn').addEventListener('click', () => {
  catModal.classList.add('hidden');
});

catForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('catFormError');
  errorEl.textContent = '';
  const formData = new FormData(catForm);

  try {
    await api.post('categories/', {
      name: formData.get('name'),
      type: formData.get('type'),
    });
    showToast('Kategori ditambahkan.');
    catModal.classList.add('hidden');
    loadCategories();
  } catch (err) {
    const data = err.response?.data;
    errorEl.textContent = data ? Object.values(data).flat().join(' ') : 'Gagal menyimpan kategori.';
  }
});

loadCategories();
