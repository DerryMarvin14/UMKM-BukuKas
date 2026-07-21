let allCategories = [];

async function loadCategories() {
  try {
    const res = await api.get('categories/');
    allCategories = res.data.results || res.data;
    const filterSelect = document.getElementById('filterCategory');
    filterSelect.innerHTML = '<option value="">Semua kategori</option>' +
      allCategories.map((c) => `<option value="${c.id}">${c.name} (${c.type === 'income' ? 'Masuk' : 'Keluar'})</option>`).join('');
    populateCategoryInput(document.getElementById('txTypeInput').value);
  } catch (err) {
    showToast('Gagal memuat kategori.', true);
  }
}

function populateCategoryInput(type) {
  const catInput = document.getElementById('txCategoryInput');
  const filtered = allCategories.filter((c) => c.type === type);
  catInput.innerHTML = '<option value="">Tanpa kategori</option>' +
    filtered.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

document.getElementById('txTypeInput').addEventListener('change', (e) => {
  populateCategoryInput(e.target.value);
});

async function loadTransactions() {
  const type = document.getElementById('filterType').value;
  const category = document.getElementById('filterCategory').value;
  const params = {};
  if (type) params.type = type;
  if (category) params.category = category;

  const tbody = document.getElementById('txTableBody');
  tbody.innerHTML = '<tr><td colspan="6" class="empty-hint">Memuat data…</td></tr>';

  try {
    const res = await api.get('transactions/', { params });
    const items = res.data.results || res.data;

    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-hint">Belum ada transaksi yang cocok.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map((tx) => `
      <tr>
        <td>${tx.date}</td>
        <td>${tx.description || '—'}</td>
        <td>${tx.category_name || '—'}</td>
        <td><span class="badge ${tx.type}">${tx.type === 'income' ? 'Masuk' : 'Keluar'}</span></td>
        <td class="align-right amount-cell ${tx.type}">${tx.type === 'income' ? '+' : '−'} ${formatRupiah(tx.amount)}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" onclick="editTx(${tx.id})">Ubah</button>
            <button class="icon-btn" onclick="deleteTx(${tx.id})">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-hint">Gagal memuat transaksi.</td></tr>';
  }
}

// ---------- Modal handling ----------

const txModal = document.getElementById('txModal');
const txForm = document.getElementById('txForm');

function openTxModal(tx = null) {
  document.getElementById('txFormError').textContent = '';
  txForm.reset();
  if (tx) {
    document.getElementById('txModalTitle').textContent = 'Ubah transaksi';
    txForm.elements['id'].value = tx.id;
    txForm.elements['type'].value = tx.type;
    populateCategoryInput(tx.type);
    txForm.elements['amount'].value = tx.amount;
    txForm.elements['date'].value = tx.date;
    txForm.elements['description'].value = tx.description || '';
    setTimeout(() => { txForm.elements['category'].value = tx.category || ''; }, 0);
  } else {
    document.getElementById('txModalTitle').textContent = 'Catat transaksi';
    txForm.elements['id'].value = '';
    populateCategoryInput('income');
    txForm.elements['date'].valueAsDate = new Date();
  }
  txModal.classList.remove('hidden');
}

function closeTxModal() {
  txModal.classList.add('hidden');
}

document.getElementById('newTxBtn').addEventListener('click', () => openTxModal());
document.getElementById('txCancelBtn').addEventListener('click', closeTxModal);

txForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('txFormError');
  errorEl.textContent = '';
  const formData = new FormData(txForm);
  const id = formData.get('id');
  const payload = {
    type: formData.get('type'),
    category: formData.get('category') || null,
    amount: formData.get('amount'),
    date: formData.get('date'),
    description: formData.get('description'),
  };

  try {
    if (id) {
      await api.put(`transactions/${id}/`, payload);
      showToast('Transaksi berhasil diperbarui.');
    } else {
      await api.post('transactions/', payload);
      showToast('Transaksi berhasil dicatat.');
    }
    closeTxModal();
    loadTransactions();
  } catch (err) {
    const data = err.response?.data;
    errorEl.textContent = data ? Object.values(data).flat().join(' ') : 'Gagal menyimpan transaksi.';
  }
});

async function editTx(id) {
  try {
    const res = await api.get(`transactions/${id}/`);
    openTxModal(res.data);
  } catch (err) {
    showToast('Gagal memuat data transaksi.', true);
  }
}

async function deleteTx(id) {
  if (!confirm('Hapus transaksi ini? Tindakan tidak bisa dibatalkan.')) return;
  try {
    await api.delete(`transactions/${id}/`);
    showToast('Transaksi dihapus.');
    loadTransactions();
  } catch (err) {
    showToast('Gagal menghapus transaksi.', true);
  }
}

document.getElementById('filterType').addEventListener('change', loadTransactions);
document.getElementById('filterCategory').addEventListener('change', loadTransactions);

loadCategories().then(loadTransactions);
