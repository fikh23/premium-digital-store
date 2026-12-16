const API_URL = '/api/products';
const productGrid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#product-search');
const categoryList = document.querySelector('#category-list');
const catalogCount = document.querySelector('#catalog-count');
const toast = document.querySelector('#toast');
let selectedCategory = 'Semua';
let allProducts = [];
let toastTimer;

const symbols = ['✦', '◈', '⌘', '▦', '✳'];
const artClasses = ['art-blue', 'art-purple', 'art-green', 'art-orange'];
const rupiah = value => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function renderProducts(products) {
  catalogCount.textContent = `${products.length} produk tersedia`;
  if (!products.length) {
    productGrid.innerHTML = '<div class="empty-state">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</div>';
    return;
  }
  productGrid.innerHTML = products.map((product, index) => `
    <article class="product-card">
      <div class="product-art ${artClasses[index % artClasses.length]}">
        <span class="product-category">${escapeHTML(product.category)}</span>
        ${
          product.image
            ? `<img class="product-art-image" src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                loading="lazy"
                onerror="this.remove()">`
            : `<span class="product-symbol" aria-hidden="true">${symbols[index % symbols.length]}</span>`
        }
      </div>
      <div class="product-content">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.description)}</p>
        <div class="license-note"><span>✓</span><span>${escapeHTML(product.license_note)}</span></div>
        <div class="product-bottom">
          <div class="product-price">${rupiah(product.price)}<small>Harga contoh</small></div>
          <button class="detail-button" type="button" data-product-id="${product.id}">Detail produk ↗</button>
        </div>
      </div>
    </article>`).join('');
}

function applyFilters() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase('id-ID');
  const filtered = allProducts.filter(product => {
    const categoryMatches = selectedCategory === 'Semua' || product.category === selectedCategory;
    const searchMatches = `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase('id-ID').includes(searchTerm);
    return categoryMatches && searchMatches;
  });
  renderProducts(filtered);
}

async function loadProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    allProducts = await response.json();
    applyFilters();
  } catch (error) {
    productGrid.innerHTML = '<div class="empty-state">Katalog belum dapat dimuat. Pastikan backend FastAPI sedang berjalan, lalu muat ulang halaman.</div>';
    catalogCount.textContent = 'Katalog tidak tersedia';
    console.error('Gagal memuat produk:', error);
  }
}

categoryList.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  selectedCategory = button.dataset.category;
  categoryList.querySelectorAll('.category-chip').forEach(chip => chip.classList.toggle('active', chip === button));
  applyFilters();
});
searchInput.addEventListener('input', applyFilters);
const productModal = document.querySelector('#product-modal');
const modalName = document.querySelector('#modal-product-name');
const modalCategory = document.querySelector('#modal-product-category');
const modalDescription = document.querySelector('#modal-product-description');
const modalLicense = document.querySelector('#modal-product-license');
const modalDelivery = document.querySelector('#modal-product-delivery');
const modalPrice = document.querySelector('#modal-product-price');
let lastFocusedElement = null;

function openProductModal(product) {
  lastFocusedElement = document.activeElement;
  modalName.textContent = product.name;
  modalCategory.textContent = product.category;
  modalDescription.textContent = product.description;
  modalLicense.textContent = product.license_note;
  modalDelivery.textContent = product.delivery_type === 'email'
    ? 'Melalui email' : product.delivery_type;
  modalPrice.textContent = rupiah(product.price);
  productModal.hidden = false;
  document.body.classList.add('modal-open');
  productModal.querySelector('.modal-close').focus();
}

function closeProductModal() {
  if (productModal.hidden) return;
  productModal.hidden = true;
  document.body.classList.remove('modal-open');
  if (lastFocusedElement) lastFocusedElement.focus();
}

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-product-id]');
  if (!button) return;
  const product = allProducts.find(item => item.id === Number(button.dataset.productId));
  if (product) openProductModal(product);
});

productModal.addEventListener('click', event => {
  if (event.target.closest('[data-close-modal]')) closeProductModal();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeProductModal();
});
document.querySelector('#year').textContent = new Date().getFullYear();
loadProducts();


const cartModal = document.querySelector('#cart-modal');
const cartItemsElement = document.querySelector('#cart-items');
const cartCountElement = document.querySelector('#cart-count');
const cartSubtotalElement = document.querySelector('#cart-subtotal');
const addToCartButton = document.querySelector('#add-to-cart');
const cart = new Map();
let activeProduct = null;

try {
  const savedCart = JSON.parse(localStorage.getItem('premium-store-cart') || '[]');
  if (Array.isArray(savedCart)) {
    savedCart.forEach(item => {
      if (Number.isInteger(item.id) && Number.isInteger(item.quantity)
          && item.quantity > 0) {
        cart.set(item.id, { id: item.id, quantity: Math.min(item.quantity, 99) });
      }
    });
  }
} catch (error) {
  console.warn('Keranjang tersimpan tidak dapat dibaca.', error);
}

function saveCart() {
  localStorage.setItem('premium-store-cart', JSON.stringify([...cart.values()]));
}

function renderCart() {
  const items = [...cart.values()].map(item => {
    const product = allProducts.find(product => product.id === item.id);
    return product ? { ...product, quantity: item.quantity } : null;
  }).filter(Boolean);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCountElement.textContent = count;
  cartSubtotalElement.textContent = rupiah(subtotal);

  if (!items.length) {
    cartItemsElement.innerHTML = '<p class="cart-empty">Keranjang masih kosong. Pilih produk dari katalog.</p>';
  } else {
    cartItemsElement.innerHTML = items.map(item => `
      <article class="cart-item">
        <div class="cart-item-info">
          <strong>${escapeHTML(item.name)}</strong>
          <span>${rupiah(item.price)} per produk</span>
          <strong class="cart-item-total">${rupiah(item.price * item.quantity)}</strong>
        </div>
        <div class="cart-item-controls">
          <button type="button" data-cart-action="minus" data-cart-id="${item.id}" aria-label="Kurangi jumlah">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-cart-action="plus" data-cart-id="${item.id}" aria-label="Tambah jumlah">+</button>
          <button type="button" class="cart-remove" data-cart-action="remove" data-cart-id="${item.id}">Hapus</button>
        </div>
      </article>
    `).join('');
  }

  document.querySelector('#cart-checkout').disabled = items.length === 0;
}

function openCart() {
  renderCart();
  cartModal.hidden = false;
  document.body.classList.add('modal-open');
  document.querySelector('#cart-close').focus();
}

function closeCart() {
  if (cartModal.hidden) return;
  cartModal.hidden = true;
  document.body.classList.remove('modal-open');
  document.querySelector('#cart-trigger').focus();
}

function addProductToCart(product) {
  const current = cart.get(product.id);
  if (current) {
    current.quantity = Math.min(current.quantity + 1, 99);
  } else {
    cart.set(product.id, { id: product.id, quantity: 1 });
  }
  saveCart();
  renderCart();
  showToast(`${product.name} ditambahkan ke keranjang.`);
}

document.querySelector('#cart-trigger').addEventListener('click', openCart);

addToCartButton.addEventListener('click', () => {
  if (!activeProduct) return;
  addProductToCart(activeProduct);
  closeProductModal();
});

cartItemsElement.addEventListener('click', event => {
  const button = event.target.closest('[data-cart-action]');
  if (!button) return;

  const id = Number(button.dataset.cartId);
  const item = cart.get(id);
  if (!item) return;

  if (button.dataset.cartAction === 'remove') {
    cart.delete(id);
  } else if (button.dataset.cartAction === 'plus') {
    item.quantity = Math.min(item.quantity + 1, 99);
  } else if (button.dataset.cartAction === 'minus') {
    item.quantity -= 1;
    if (item.quantity <= 0) cart.delete(id);
  }

  saveCart();
  renderCart();
});

cartModal.addEventListener('click', event => {
  if (event.target.closest('[data-close-cart]') ||
      event.target.closest('#cart-close')) {
    closeCart();
  }
});

const checkoutModal = document.querySelector('#checkout-modal');
const checkoutForm = document.querySelector('#checkout-form');
const checkoutSummary = document.querySelector('#checkout-summary');
const checkoutTotal = document.querySelector('#checkout-total');
const checkoutError = document.querySelector('#checkout-error');
const checkoutSubmit = document.querySelector('#checkout-submit');
const checkoutFormView = document.querySelector('#checkout-form-view');
const checkoutSuccess = document.querySelector('#checkout-success');

function renderCheckoutSummary() {
  const items = [...cart.values()].map(item => {
    const product = allProducts.find(p => p.id === item.id);
    return product ? { ...product, quantity: item.quantity } : null;
  }).filter(Boolean);

  if (!items.length) {
    checkoutSummary.innerHTML = '<p>Keranjang kosong. Silakan pilih produk kembali.</p>';
    checkoutTotal.textContent = rupiah(0);
    return false;
  }

  checkoutSummary.innerHTML = items.map(item => `
    <div class="checkout-summary-row">
      <span>${escapeHTML(item.name)} × ${item.quantity}</span>
      <strong>${rupiah(item.price * item.quantity)}</strong>
    </div>
  `).join('');

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  checkoutTotal.textContent = rupiah(total);
  return true;
}

function openCheckout() {
  if (!renderCheckoutSummary()) {
    showToast('Keranjang kosong. Tambahkan produk terlebih dahulu.');
    return;
  }

  checkoutFormView.hidden = false;
  checkoutSuccess.hidden = true;
  checkoutError.hidden = true;
  checkoutForm.reset();
  checkoutModal.hidden = false;
  document.body.classList.add('modal-open');
  document.querySelector('#checkout-name').focus();
}

function closeCheckout() {
  checkoutModal.hidden = true;
  document.body.classList.remove('modal-open');
  document.querySelector('#cart-trigger').focus();
}

document.querySelector('#cart-checkout').addEventListener('click', () => {
  if (cart.size === 0) {
    showToast('Keranjang masih kosong.');
    return;
  }
  closeCart();
  openCheckout();
});

document.querySelector('#checkout-close').addEventListener('click', closeCheckout);
document.querySelector('#checkout-back').addEventListener('click', () => {
  closeCheckout();
  openCart();
});
checkoutModal.addEventListener('click', event => {
  if (event.target.closest('[data-close-checkout]')) closeCheckout();
});

checkoutForm.addEventListener('submit', async event => {
  event.preventDefault();
  checkoutError.hidden = true;

  if (!renderCheckoutSummary()) {
    checkoutError.textContent = 'Keranjang kosong. Silakan pilih produk kembali.';
    checkoutError.hidden = false;
    return;
  }

  const items = [...cart.values()].map(item => ({
    product_id: item.id,
    quantity: item.quantity
  }));

  checkoutSubmit.disabled = true;
  checkoutSubmit.textContent = 'Menyimpan pesanan...';

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: document.querySelector('#checkout-name').value.trim(),
        customer_email: document.querySelector('#checkout-email').value.trim(),
        items
      })
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = result.detail;
      const message = Array.isArray(detail)
        ? detail.map(error => error.msg).join(', ')
        : (typeof detail === 'string' ? detail : 'Pesanan gagal disimpan.');
      throw new Error(message);
    }

    document.querySelector('#checkout-order-number').textContent = result.order_number;
    document.querySelector('#checkout-success-detail').textContent =
      `Total: ${rupiah(result.total_amount)} · Status: Menunggu Pembayaran`;

    cart.clear();
    saveCart();
    renderCart();

    checkoutFormView.hidden = true;
    checkoutSuccess.hidden = false;
  } catch (error) {
    checkoutError.textContent = error.message || 'Terjadi kesalahan. Silakan coba lagi.';
    checkoutError.hidden = false;
  } finally {
    checkoutSubmit.disabled = false;
    checkoutSubmit.textContent = 'Buat Pesanan';
  }
});

document.querySelector('#checkout-finish').addEventListener('click', () => {
  closeCheckout();
  showToast('Pesanan tersimpan. Silakan simpan nomor pesanan kamu.');
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !checkoutModal.hidden) closeCheckout();
});


const originalOpenProductModal = openProductModal;
openProductModal = function(product) {
  activeProduct = product;
  originalOpenProductModal(product);
};

const originalCloseProductModal = closeProductModal;
closeProductModal = function() {
  originalCloseProductModal();
  activeProduct = null;
};

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !cartModal.hidden) closeCart();
});

const originalLoadProducts = loadProducts;
loadProducts = async function() {
  await originalLoadProducts();
  renderCart();
};


// CUSTOMER ACCOUNT INTEGRATION
(() => {
  const accountModal = document.querySelector('#account-modal');
  const accountTrigger = document.querySelector('#account-trigger');
  const accountClose = document.querySelector('#account-close');
  const loginTab = document.querySelector('#account-login-tab');
  const registerTab = document.querySelector('#account-register-tab');
  const loginForm = document.querySelector('#account-login-form');
  const registerForm = document.querySelector('#account-register-form');
  const profilePanel = document.querySelector('#account-profile');
  const profileName = document.querySelector('#account-profile-name');
  const profileEmail = document.querySelector('#account-profile-email');
  const logoutButton = document.querySelector('#account-logout');

  if (!accountModal || !accountTrigger || !loginForm || !registerForm) {
    console.error('Elemen modal akun tidak lengkap. Periksa frontend/index.html.');
    return;
  }

  let currentCustomer = null;

  function showAccountError(id, message) {
    const element = document.querySelector(id);
    if (!element) return;
    element.textContent = message;
    element.hidden = !message;
  }

  function clearAccountErrors() {
    [
      '#account-login-error',
      '#account-register-error',
      '#account-profile-error'
    ].forEach(id => showAccountError(id, ''));
  }

  function selectAccountTab(tab) {
    const isLogin = tab === 'login';
    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    profilePanel.hidden = true;
    loginTab.classList.toggle('active', isLogin);
    registerTab.classList.toggle('active', !isLogin);
    clearAccountErrors();
  }

  async function openAccount() {
    if (currentCustomer) {
      window.location.assign('/account');
      return;
    }

    try {
      const customer = await requestCustomerAPI('me');
      currentCustomer = customer;
      window.location.assign('/account');
      return;
    } catch (error) {
      currentCustomer = null;
    }

    accountModal.hidden = false;
    selectAccountTab('login');
  }

  function closeAccount() {
    accountModal.hidden = true;
    clearAccountErrors();
  }

  function renderCustomer(customer) {
    currentCustomer = customer;
    loginForm.hidden = true;
    registerForm.hidden = true;
    loginTab.classList.remove('active');
    registerTab.classList.remove('active');
    profilePanel.hidden = false;
    profileName.textContent = customer.name;
    profileEmail.textContent = customer.email;
    accountTrigger.textContent = 'Akun Saya';
    clearAccountErrors();
  }

  async function requestCustomerAPI(endpoint, options = {}) {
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
      const detail = result.detail;
      const message = Array.isArray(detail)
        ? detail.map(item => item.msg).join(', ')
        : (typeof detail === 'string' ? detail : 'Permintaan gagal. Silakan coba lagi.');
      throw new Error(message);
    }

    return result;
  }

  accountTrigger.addEventListener('click', openAccount);
  if (accountClose) accountClose.addEventListener('click', closeAccount);

  accountModal.addEventListener('click', event => {
    if (event.target.closest('[data-close-account]')) closeAccount();
  });

  loginTab.addEventListener('click', () => selectAccountTab('login'));
  registerTab.addEventListener('click', () => selectAccountTab('register'));

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    showAccountError('#account-login-error', '');

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Memproses...';

    try {
      const result = await requestCustomerAPI('login', {
        method: 'POST',
        body: JSON.stringify({
          email: loginForm.elements.email.value.trim(),
          password: loginForm.elements.password.value
        })
      });

      loginForm.reset();
      window.location.assign('/account');
    } catch (error) {
      showAccountError('#account-login-error', error.message);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Login';
    }
  });

  registerForm.addEventListener('submit', async event => {
    event.preventDefault();
    showAccountError('#account-register-error', '');

    const submitButton = registerForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Membuat akun...';

    try {
      const name = registerForm.elements.name.value.trim();
      const email = registerForm.elements.email.value.trim();
      const password = registerForm.elements.password.value;

      await requestCustomerAPI('register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });

      registerForm.reset();
      selectAccountTab('login');
      loginForm.elements.email.value = email;
      showAccountError('#account-login-error', 'Akun berhasil dibuat. Silakan login.');
    } catch (error) {
      showAccountError('#account-register-error', error.message);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Buat akun';
    }
  });

  if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
      logoutButton.disabled = true;
      showAccountError('#account-profile-error', '');

      try {
        await requestCustomerAPI('logout', { method: 'POST' });
        currentCustomer = null;
        selectAccountTab('login');
        closeAccount();
        showToast('Logout pelanggan berhasil.');
      } catch (error) {
        showAccountError('#account-profile-error', error.message);
      } finally {
        logoutButton.disabled = false;
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !accountModal.hidden) closeAccount();
  });

  requestCustomerAPI('me')
    .then(customer => {
      currentCustomer = customer;
      accountTrigger.textContent = 'Akun Saya';
    })
    .catch(() => {
      currentCustomer = null;
    });
})();
