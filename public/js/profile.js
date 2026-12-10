(() => {
  "use strict";

  if (!window.BelliniAuth.requireAuthentication("daftar1.html")) {
    return;
  }

const statusMap = {
  packing: { label: "Sedang Dikemas", cls: "badge-packing" },
  done:    { label: "Selesai",        cls: "badge-done" }
};

/* ============ HELPER ============ */
const $ = (sel) => document.querySelector(sel);

const formatRupiah = (n) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(n);

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function escapeHTML(value) {
  const replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return value.replace(/[&<>"']/g, (character) => replacements[character]);
}

function isStoredOrder(order) {
  return (
    order !== null &&
    typeof order === "object" &&
    typeof order.id === "string" &&
    typeof order.date === "string" &&
    typeof order.status === "string" &&
    Number.isFinite(order.total) &&
    Array.isArray(order.items) &&
    order.items.every((item) =>
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string" &&
      typeof item.variant === "string" &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      Number.isInteger(item.qty) &&
      item.qty > 0 &&
      typeof item.image === "string" &&
      item.image.startsWith("images/")
    )
  );
}

function readOrderHistory() {
  const savedOrders = localStorage.getItem("belliniOrderHistory");
  if (savedOrders === null) {
    return [];
  }

  try {
    const orders = JSON.parse(savedOrders);
    if (!Array.isArray(orders) || !orders.every(isStoredOrder)) {
      console.error("Riwayat pesanan tersimpan memiliki format yang tidak valid.");
      return [];
    }

    return orders;
  } catch (error) {
    console.error("Riwayat pesanan tersimpan tidak dapat dibaca.", error);
    return [];
  }
}

function getRegistrationData() {
  const savedRegistration =
    localStorage.getItem("belliniProfile") ||
    sessionStorage.getItem("registerStep1");
  if (!savedRegistration) {
    return null;
  }

  try {
    const registration = JSON.parse(savedRegistration);
    if (!registration || typeof registration !== "object" || Array.isArray(registration)) {
      console.error("Data pendaftaran tersimpan memiliki format yang tidak valid.");
      return null;
    }

    localStorage.setItem("belliniProfile", JSON.stringify(registration));
    return registration;
  } catch (error) {
    console.error("Data pendaftaran tersimpan tidak dapat dibaca.", error);
    return null;
  }
}

function getProfilePhoto() {
  const savedPhoto = localStorage.getItem("belliniProfilePhoto");
  if (
    typeof savedPhoto === "string" &&
    /^data:image\/(?:jpeg|png);base64,/i.test(savedPhoto)
  ) {
    return savedPhoto;
  }

  return null;
}

function renderProfile() {
  const registration = getRegistrationData();
  const name = typeof registration?.nama === "string" ? registration.nama.trim() : "";
  const email = typeof registration?.email === "string" ? registration.email.trim() : "";
  const phone = typeof registration?.telepon === "string" ? registration.telepon.trim() : "";
  const address = typeof registration?.alamat === "string" ? registration.alamat.trim() : "";
  const initials = name
    ? name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
    : "?";

  const avatarInitials = $("#avatarInitials");
  const avatarImage = $("#avatarImage");
  const profilePhoto = getProfilePhoto();

  avatarInitials.textContent = initials;
  avatarInitials.hidden = Boolean(profilePhoto);
  avatarImage.hidden = !profilePhoto;
  if (profilePhoto) {
    avatarImage.src = profilePhoto;
    avatarImage.alt = `Foto profil ${name || "pengguna"}`;
  }
  $("#profileName").textContent = name || "Nama belum tersedia";
  $("#profileEmail").textContent = email || "Email belum tersedia";
  $("#phone").textContent = phone || "Nomor telepon belum tersedia";
  $("#address").textContent = address || "Alamat belum tersedia";
}

let toastTimer;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ============ RENDER RIWAYAT PESANAN ============ */
function renderOrders() {
  const list = $("#ordersList");
  const orders = readOrderHistory();

  if (orders.length === 0) {
    list.innerHTML = '<p class="orders-empty">Belum ada riwayat pesanan.</p>';
    return;
  }

  list.innerHTML = orders.map((order) => {
    const status = statusMap[order.status] || {
      label: "Status tidak tersedia",
      cls: "badge-done",
    };
    const single = order.items.length === 1;

    const itemsHtml = order.items.map((item, index) => `
      <div class="item">
        <div class="thumb">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
        </div>
        <div>
          <p class="item-name">${escapeHTML(item.name)}</p>
          <p class="item-variant">${escapeHTML(item.variant)} • Qty ${item.qty}</p>
        </div>
      </div>
      ${single && order.status === "done"
        ? `<button class="btn btn-sm" data-reorder="${escapeHTML(order.id)}" data-item="${index}">Beli Lagi</button>`
        : ""}
    `).join("");

    return `
      <article class="order-card">
        <div class="order-head">
          <div>
            <p class="order-id">#${escapeHTML(order.id)}</p>
            <p class="order-date">${formatDate(order.date)} • ${order.items.length} produk</p>
          </div>
          <span class="badge ${status.cls}">${status.label}</span>
        </div>

        <div class="order-items ${single && order.status === "done" ? "single" : ""}">
          ${itemsHtml}
        </div>

        <div class="order-foot">
          <span>Total Pembayaran</span>
          <strong class="order-total">${formatRupiah(order.total)}</strong>
        </div>
      </article>
    `;
  }).join("");
}

function updateCartBadge() {
  const badge = $("#cartBadge");
  badge.textContent = window.BelliniCart.getCount();
  badge.classList.remove("bump");
  void badge.offsetWidth; // restart animasi
  badge.classList.add("bump");
}

/* ============ EVENT ============ */
// Tombol "Beli Lagi"
$("#ordersList").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-reorder]");
  if (!btn) return;

  const order = readOrderHistory().find((savedOrder) => savedOrder.id === btn.dataset.reorder);
  const item = order?.items[Number(btn.dataset.item)];
  if (!item) {
    showToast("Produk pesanan tidak ditemukan");
    return;
  }

  window.BelliniCart.add(
    {
      id: item.id,
      category: item.category,
      name: item.name,
      price: item.price,
      image: item.image,
    },
    item.variant
  );
  updateCartBadge();
  showToast(`${item.name} ditambahkan ke keranjang`);
});

// Cari produk
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("#searchInput").value.trim();
  if (!q) return showToast("Masukkan kata kunci pencarian");
  showToast(`Mencari "${q}"...`);
  // TODO: arahkan ke halaman hasil pencarian, mis. location.href = `cari.html?q=${encodeURIComponent(q)}`
});

// Keranjang
$("#cartBtn").addEventListener("click", () => {
  window.location.href = "keranjang.html";
});

// Keluar akun
$("#logoutBtn").addEventListener("click", () => {
  if (confirm("Yakin ingin keluar dari akun?")) {
    window.BelliniAuth.logout();
    window.location.href = "login.html";
  }
});

/* ============ INIT ============ */
renderProfile();
renderOrders();
updateCartBadge();
})();