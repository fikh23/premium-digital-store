"use strict";

const loginPanel = document.getElementById("loginPanel");
const dashboardPanel = document.getElementById("dashboardPanel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const dashboardMessage = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");
const refreshButton = document.getElementById("refreshButton");
const ordersBody = document.getElementById("ordersBody");

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `message ${type}`.trim();
}

function setLoggedIn(loggedIn) {
  loginPanel.classList.toggle("hidden", loggedIn);
  dashboardPanel.classList.toggle("hidden", !loggedIn);
  logoutButton.classList.toggle("hidden", !loggedIn);

  const productsPanel = document.getElementById("productsPanel");
  if (productsPanel) {
    productsPanel.classList.toggle("hidden", !loggedIn);
  }
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Respons kosong atau bukan JSON ditangani di bawah.
  }

  if (response.status === 401) {
    setLoggedIn(false);
    throw new Error("Sesi berakhir atau kamu belum login. Silakan login kembali.");
  }

  if (!response.ok) {
    throw new Error(data.detail || "Permintaan gagal. Silakan coba lagi.");
  }

  return data;
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function makeCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function renderOrderItems(items) {
  const cell = document.createElement("td");
  cell.className = "order-items";

  for (const item of items || []) {
    const line = document.createElement("p");
    line.textContent =
      `${item.product_name} × ${item.quantity} — ${formatRupiah(item.line_total)}`;
    cell.appendChild(line);
  }

  if (!items || items.length === 0) {
    cell.textContent = "Tidak ada detail item";
  }

  return cell;
}

function renderStatus(status) {
  const cell = document.createElement("td");
  const badge = document.createElement("span");
  const normalized = String(status || "").toLowerCase();

  badge.className = "status";
  if (normalized === "paid") badge.classList.add("paid");
  if (normalized === "cancelled") badge.classList.add("cancelled");

  const labels = {
    pending: "Menunggu Pembayaran",
    paid: "Dibayar",
    cancelled: "Dibatalkan",
  };

  badge.textContent = labels[normalized] || status || "Tidak diketahui";
  cell.appendChild(badge);
  return cell;
}


async function updateOrderStatus(orderNumber, status) {
  const message = status === "paid"
    ? "Pastikan pembayaran sudah terverifikasi. Tandai pesanan sebagai dibayar?"
    : "Yakin ingin membatalkan pesanan ini?";

  if (!window.confirm(message)) return;

  try {
    await apiRequest(
      `/api/admin/orders/${encodeURIComponent(orderNumber)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );

    showMessage(dashboardMessage, "Status pesanan berhasil diperbarui.", "success");
    await loadOrders();
  } catch (error) {
    showMessage(dashboardMessage, error.message, "error");
  }
}

function renderOrderActions(order) {
  const cell = document.createElement("td");

  if (order.status === "paid") {
    cell.textContent = "Disetujui";
    cell.className = "action-approved";
    return cell;
  }

  if (order.status === "cancelled") {
    cell.textContent = "Ditolak";
    cell.className = "action-rejected";
    return cell;
  }

  if (order.status !== "pending") {
    cell.textContent = "Tidak ada tindakan";
    return cell;
  }

  const paidButton = document.createElement("button");
  paidButton.type = "button";
  paidButton.className = "button primary";
  paidButton.textContent = "Tandai Dibayar";
  paidButton.addEventListener("click", () => {
    updateOrderStatus(order.order_number, "paid");
  });

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "button secondary";
  cancelButton.textContent = "Batalkan";
  cancelButton.style.marginTop = "8px";
  cancelButton.addEventListener("click", () => {
    updateOrderStatus(order.order_number, "cancelled");
  });

  cell.append(paidButton, document.createElement("br"), cancelButton);
  return cell;
}

function renderOrders(orders) {
  ordersBody.replaceChildren();

  if (!orders.length) {
    const row = document.createElement("tr");
    const cell = makeCell("Belum ada pesanan.");
    cell.colSpan = 7;
    row.appendChild(cell);
    ordersBody.appendChild(row);
    return;
  }

  for (const order of orders) {
    const row = document.createElement("tr");

    row.appendChild(makeCell(order.order_number));
    row.appendChild(
      makeCell(`${order.customer_name}\n${order.customer_email}`)
    );
    row.appendChild(renderOrderItems(order.items));
    row.appendChild(makeCell(formatRupiah(order.total_amount)));
    row.appendChild(renderStatus(order.status));
    row.appendChild(makeCell(formatDate(order.created_at)));
    row.appendChild(renderOrderActions(order));

    ordersBody.appendChild(row);
  }
}

async function loadOrders() {
  refreshButton.disabled = true;
  showMessage(dashboardMessage, "Memuat data pesanan...");

  try {
    const data = await apiRequest("/api/admin/orders?limit=100&offset=0");
    const orders = Array.isArray(data.orders) ? data.orders : [];

    document.getElementById("totalOrders").textContent = data.total ?? orders.length;
    document.getElementById("pendingOrders").textContent =
      orders.filter((order) => order.status === "pending").length;
    document.getElementById("paidOrders").textContent =
      orders.filter((order) => order.status === "paid").length;

    renderOrders(orders);
    showMessage(dashboardMessage, `Berhasil memuat ${orders.length} pesanan.`, "success");
  } catch (error) {
    showMessage(dashboardMessage, error.message, "error");
  } finally {
    refreshButton.disabled = false;
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = loginForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  showMessage(loginMessage, "Memeriksa akun...");

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  try {
    await apiRequest("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    loginForm.reset();
    showMessage(loginMessage, "");
    setLoggedIn(true);
    await loadOrders();
    await loadProducts();
  } catch (error) {
    showMessage(loginMessage, error.message, "error");
  } finally {
    submitButton.disabled = false;
  }
});

refreshButton.addEventListener("click", loadOrders);

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await apiRequest("/api/admin/logout", { method: "POST" });
  } catch (error) {
    showMessage(loginMessage, error.message, "error");
  } finally {
    setLoggedIn(false);
    showMessage(dashboardMessage, "");
    logoutButton.disabled = false;
  }
});

async function checkSession() {
  try {
    await apiRequest("/api/admin/me");
    setLoggedIn(true);
    await loadOrders();
    await loadProducts();
  } catch {
    setLoggedIn(false);
  }
}

setLoggedIn(false);
checkSession();

// ===== PENGELOLAAN PRODUK ADMIN =====
const productsBody = document.getElementById("productsBody");
const productsMessage = document.getElementById("productsMessage");
const productForm = document.getElementById("productForm");
const productFormTitle = document.getElementById("productFormTitle");
const addProductButton = document.getElementById("addProductButton");
const cancelProductButton = document.getElementById("cancelProductButton");
const productSearch = document.getElementById("productSearch");
const saveProductButton = document.getElementById("saveProductButton");

let adminProducts = [];
let productSearchTimer;

const productImageInput = document.getElementById("productImage");
const productImagePreviewContainer = document.getElementById("productImagePreviewContainer");
const productImagePreview = document.getElementById("productImagePreview");
const productImagePreviewLabel = document.getElementById("productImagePreviewLabel");
const removeProductImageButton = document.getElementById("removeProductImageButton");

let existingProductImage = null;
let selectedImagePreviewUrl = null;
let removeExistingProductImage = false;

function showProductImagePreview(src, label) {
  if (!src) {
    productImagePreviewContainer.classList.add("hidden");
    productImagePreview.removeAttribute("src");
    productImagePreviewLabel.textContent = "";
    return;
  }

  productImagePreview.src = src;
  productImagePreviewLabel.textContent = label;
  productImagePreviewContainer.classList.remove("hidden");
}

function resetProductImageState() {
  if (selectedImagePreviewUrl) {
    URL.revokeObjectURL(selectedImagePreviewUrl);
    selectedImagePreviewUrl = null;
  }

  existingProductImage = null;
  removeExistingProductImage = false;
  productImageInput.value = "";
  showProductImagePreview(null, "");
}

function resetProductForm() {
  productForm.reset();
  document.getElementById("productId").value = "";
  resetProductImageState();
  productFormTitle.textContent = "Tambah Produk";
  saveProductButton.textContent = "Simpan Produk";
}

function openProductForm(product = null) {
  resetProductForm();

  if (product) {
    document.getElementById("productId").value = String(product.id);
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = String(product.price);
    document.getElementById("productCategory").value = product.category;
    existingProductImage = product.image || null;
    removeExistingProductImage = false;
    showProductImagePreview(
      existingProductImage,
      existingProductImage ? "Gambar produk saat ini" : ""
    );
    document.getElementById("productDescription").value = product.description;
    productFormTitle.textContent = `Edit Produk #${product.id}`;
    saveProductButton.textContent = "Simpan Perubahan";
  }

  productForm.classList.remove("hidden");
  document.getElementById("productName").focus();
}

function renderProductRow(product) {
  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.className = "product-name-cell";

  if (product.image) {
    const image = document.createElement("img");
    image.className = "admin-product-image";
    image.src = product.image;
    image.alt = "";
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => image.remove(), { once: true });
    nameCell.appendChild(image);
  }

  const name = document.createElement("span");
  name.textContent = product.name;
  nameCell.appendChild(name);
  row.appendChild(nameCell);

  const categoryCell = document.createElement("td");
  categoryCell.textContent = product.category;
  row.appendChild(categoryCell);

  const priceCell = document.createElement("td");
  priceCell.textContent = formatRupiah(product.price);
  row.appendChild(priceCell);

  const statusCell = document.createElement("td");
  const statusBadge = document.createElement("span");
  statusBadge.className = `product-status ${product.is_active ? "active" : "inactive"}`;
  statusBadge.textContent = product.is_active ? "Aktif" : "Nonaktif";
  statusCell.appendChild(statusBadge);
  row.appendChild(statusCell);

  const actionsCell = document.createElement("td");
  actionsCell.className = "product-actions-cell";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "button secondary";
  editButton.textContent = "Edit";
  editButton.addEventListener("click", () => openProductForm(product));

  const activeButton = document.createElement("button");
  activeButton.type = "button";
  activeButton.className = "button secondary";
  activeButton.textContent = product.is_active ? "Nonaktifkan" : "Aktifkan";
  activeButton.addEventListener("click", () => toggleProductActive(product));

  actionsCell.append(editButton, activeButton);
  row.appendChild(actionsCell);

  return row;
}

function renderProducts(products) {
  productsBody.replaceChildren();

  if (!products.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "Tidak ada produk yang cocok.";
    row.appendChild(cell);
    productsBody.appendChild(row);
    return;
  }

  for (const product of products) {
    productsBody.appendChild(renderProductRow(product));
  }
}

async function loadProducts() {
  productsBody.setAttribute("aria-busy", "true");

  try {
    const query = productSearch.value.trim();
    const params = new URLSearchParams();
    if (query) params.set("search", query);

    const suffix = params.size ? `?${params.toString()}` : "";
    const data = await apiRequest(`/api/admin/products${suffix}`);
    adminProducts = Array.isArray(data.products) ? data.products : [];

    renderProducts(adminProducts);
    showMessage(
      productsMessage,
      `${adminProducts.length} produk ditemukan.`,
      "success"
    );
  } catch (error) {
    showMessage(productsMessage, error.message, "error");
  } finally {
    productsBody.removeAttribute("aria-busy");
  }
}

async function toggleProductActive(product) {
  const nextState = !product.is_active;
  const message = nextState
    ? `Aktifkan produk "${product.name}"?`
    : `Nonaktifkan produk "${product.name}"? Produk tidak akan dihapus.`;

  if (!window.confirm(message)) return;

  try {
    await apiRequest(
      `/api/admin/products/${product.id}/active`,
      {
        method: "PATCH",
        body: JSON.stringify({ is_active: nextState }),
      }
    );

    showMessage(
      productsMessage,
      nextState ? "Produk berhasil diaktifkan." : "Produk berhasil dinonaktifkan.",
      "success"
    );
    await loadProducts();
  } catch (error) {
    showMessage(productsMessage, error.message, "error");
  }
}

productImageInput.addEventListener("change", () => {
  const file = productImageInput.files[0];

  if (!file) {
    if (existingProductImage && !removeExistingProductImage) {
      showProductImagePreview(existingProductImage, "Gambar produk saat ini");
    } else {
      showProductImagePreview(null, "");
    }
    return;
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
    productImageInput.value = "";
    showMessage(
      productsMessage,
      "Pilih gambar JPEG, PNG, atau WebP dengan ukuran maksimal 5 MB.",
      "error"
    );
    return;
  }

  if (selectedImagePreviewUrl) URL.revokeObjectURL(selectedImagePreviewUrl);
  selectedImagePreviewUrl = URL.createObjectURL(file);
  removeExistingProductImage = false;
  showProductImagePreview(selectedImagePreviewUrl, file.name);
});

removeProductImageButton.addEventListener("click", () => {
  if (selectedImagePreviewUrl) {
    URL.revokeObjectURL(selectedImagePreviewUrl);
    selectedImagePreviewUrl = null;
  }

  productImageInput.value = "";
  existingProductImage = null;
  removeExistingProductImage = true;
  showProductImagePreview(null, "");
});

addProductButton.addEventListener("click", () => openProductForm());

cancelProductButton.addEventListener("click", () => {
  productForm.classList.add("hidden");
  resetProductForm();
});

productSearch.addEventListener("input", () => {
  clearTimeout(productSearchTimer);
  productSearchTimer = setTimeout(loadProducts, 250);
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = document.getElementById("productId").value;
  const file = productImageInput.files[0] || null;
  const payload = {
    name: document.getElementById("productName").value.trim(),
    price: Number(document.getElementById("productPrice").value),
    category: document.getElementById("productCategory").value.trim(),
    description: document.getElementById("productDescription").value.trim(),
    image: removeExistingProductImage ? null : existingProductImage,
  };

  if (file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage(productsMessage, "Pilih gambar JPEG, PNG, atau WebP.", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage(productsMessage, "Ukuran gambar maksimal 5 MB.", "error");
      return;
    }
  }

  if (!Number.isSafeInteger(payload.price) || payload.price < 0) {
    showMessage(productsMessage, "Harga harus berupa bilangan bulat nol atau lebih.", "error");
    return;
  }

  saveProductButton.disabled = true;

  try {
    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await fetch("/api/admin/products/upload-image", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
      });

      let uploadData = {};
      try {
        uploadData = await uploadResponse.json();
      } catch {
        // Tangani respons upload yang bukan JSON.
      }

      if (!uploadResponse.ok) {
        throw new Error(uploadData.detail || "Upload gambar gagal.");
      }

      payload.image = uploadData.image;
    }

    await apiRequest(
      id ? `/api/admin/products/${encodeURIComponent(id)}` : "/api/admin/products",
      {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );

    productForm.classList.add("hidden");
    resetProductForm();
    showMessage(
      productsMessage,
      id ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.",
      "success"
    );
    await loadProducts();
  } catch (error) {
    showMessage(productsMessage, error.message, "error");
  } finally {
    saveProductButton.disabled = false;
  }
});
