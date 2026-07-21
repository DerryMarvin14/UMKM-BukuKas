let categoryChart = null;

async function loadSummary() {
  const start = document.getElementById('filterStart').value;
  const end = document.getElementById('filterEnd').value;
  const params = {};
  if (start) params.start = start;
  if (end) params.end = end;

  try {
    const res = await api.get('summary/', { params });
    const { total_income, total_expense, balance, by_category } = res.data;

    document.getElementById('statIncome').textContent = formatRupiah(total_income);
    document.getElementById('statExpense').textContent = formatRupiah(total_expense);
    document.getElementById('statBalance').textContent = formatRupiah(balance);

    renderChart(by_category);
  } catch (err) {
    showToast('Gagal memuat ringkasan.', true);
  }
}

function renderChart(byCategory) {
  const labels = byCategory.map((c) => c.category__name || 'Tanpa kategori');
  const data = byCategory.map((c) => Number(c.total));
  const colors = byCategory.map((c) => (c.type === 'income' ? '#1F7A5C' : '#A3402C'));

  const ctx = document.getElementById('categoryChart').getContext('2d');
  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderRadius: 6,
        barThickness: 22,
      }],
    },
    options: {
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { callback: (v) => formatRupiah(v) } },
      },
    },
  });
}

async function loadRecent() {
  try {
    const res = await api.get('transactions/');
    const items = res.data.results || res.data;
    const recent = items.slice(0, 5);
    const list = document.getElementById('recentList');

    if (recent.length === 0) {
      list.innerHTML = '<p class="empty-hint">Belum ada transaksi. Mulai catat di halaman Transaksi.</p>';
      return;
    }

    list.innerHTML = recent.map((tx) => `
      <div class="lp-row">
        <span>${tx.description || (tx.category_name || 'Tanpa kategori')} · ${tx.date}</span>
        <span class="lp-amount ${tx.type}">${tx.type === 'income' ? '+' : '−'} ${formatRupiah(tx.amount)}</span>
      </div>
    `).join('');
  } catch (err) {
    showToast('Gagal memuat transaksi terbaru.', true);
  }
}

document.getElementById('applyFilter').addEventListener('click', loadSummary);

loadSummary();
loadRecent();
