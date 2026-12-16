(() => {
  const pageMessage = document.querySelector('#page-message');
  const dashboardContent = document.querySelector('#dashboard-content');
  const customerName = document.querySelector('#customer-name');
  const customerEmail = document.querySelector('#customer-email');
  const logoutButton = document.querySelector('#logout-button');

  async function requestCustomer(endpoint, options = {}) {
    const response = await fetch(`/api/customer/${endpoint}`, {
      credentials: 'same-origin',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        typeof result.detail === 'string'
          ? result.detail
          : 'Permintaan tidak berhasil.'
      );
    }

    return result;
  }


  const ordersMessage = document.querySelector('#orders-message');
  const ordersList = document.querySelector('#orders-list');

  function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  async function loadOrderHistory() {
    ordersMessage.textContent = 'Memuat riwayat pesanan...';
    ordersList.replaceChildren();

    try {
      const orders = await requestCustomer('orders');

      if (!orders.length) {
        ordersMessage.textContent =
          'Belum ada pesanan yang tercatat pada akun ini.';
        return;
      }

      ordersMessage.textContent = `${orders.length} pesanan ditemukan.`;

      for (const order of orders) {
        const card = document.createElement('article');
        card.className = 'card order-history-item';

        const heading = document.createElement('h3');
        heading.textContent = order.order_number;

        const date = document.createElement('p');
        date.textContent = `Tanggal: ${formatDate(order.created_at)}`;

        const status = document.createElement('p');
        status.textContent = `Status: ${order.status}`;

        const total = document.createElement('p');
        total.textContent = `Total: ${formatRupiah(order.total_amount)}`;

        const itemsHeading = document.createElement('p');
        itemsHeading.textContent = 'Produk:';

        const itemsList = document.createElement('ul');

        for (const item of order.items || []) {
          const listItem = document.createElement('li');
          listItem.textContent =
            `${item.product_name} × ${item.quantity} — ${formatRupiah(item.line_total)}`;
          itemsList.appendChild(listItem);
        }

        card.append(heading, date, status, total, itemsHeading, itemsList);
        ordersList.appendChild(card);
      }
    } catch (error) {
      ordersMessage.textContent =
        `Riwayat pesanan gagal dimuat: ${error.message}`;
    }
  }

  async function loadDashboard() {
    try {
      const customer = await requestCustomer('me');

      customerName.textContent = customer.name;
      customerEmail.textContent = customer.email;
      pageMessage.hidden = true;
      dashboardContent.hidden = false;
      await loadOrderHistory();
    } catch (error) {
      pageMessage.textContent =
        'Sesi pelanggan tidak ditemukan. Kamu akan diarahkan kembali ke toko untuk login.';
      pageMessage.classList.add('error');

      window.setTimeout(() => {
        window.location.replace('/?account=login');
      }, 1800);
    }
  }

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = 'Keluar...';

    try {
      await requestCustomer('logout', { method: 'POST' });
      window.location.replace('/');
    } catch (error) {
      pageMessage.hidden = false;
      pageMessage.textContent = error.message;
      pageMessage.classList.add('error');
      logoutButton.disabled = false;
      logoutButton.textContent = 'Logout';
    }
  });

  loadDashboard();
})();
