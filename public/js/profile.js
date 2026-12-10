(() => {
  "use strict";

  if (!window.BelliniAuth.requireAuthentication("daftar1.html")) {
    return;
  }

/* ============ DATA ============ */
const orders = [
  {
    id: "BLN-2026-0842",
    date: "6 Desember 2026",
    status: "packing", // packing | done
    items: [
      { name: "Gaun Midi Satin Cerise", variant: "Cherry Cola • Ukuran M", type: "gaun" },
      { name: "Tas Bahu Kulit Merlot", variant: "Cherry Cola • Rose Bronze", type: "tas" }
    ],
    total: 3640000
  },
  {
    id: "BLN-2026-0719",
    date: "18 November 2026",
    status: "done",
    items: [
      { name: "Slingback Patent Amarena", variant: "Heels • Ukuran 38", type: "heels" }
    ],
    total: 1680000
  }
];

const statusMap = {
  packing: { label: "Sedang Dikemas", cls: "badge-packing" },
  done:    { label: "Selesai",        cls: "badge-done" }
};

/* ============ HELPER ============ */
const $ = (sel) => document.querySelector(sel);

const formatRupiah = (n) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(n);

function getRegistrationData() {
  const savedRegistration = sessionStorage.getItem("registerStep1");
  if (!savedRegistration) {
    return null;
  }

  try {
    const registration = JSON.parse(savedRegistration);
    if (!registration || typeof registration !== "object" || Array.isArray(registration)) {
      console.error("Data pendaftaran tersimpan memiliki format yang tidak valid.");
      return null;
    }

    return registration;
  } catch (error) {
    console.error("Data pendaftaran tersimpan tidak dapat dibaca.", error);
    return null;
  }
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

  $("#avatar").textContent = initials;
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

  list.innerHTML = orders.map((o) => {
    const st = statusMap[o.status];
    const single = o.items.length === 1;

    const itemsHtml = o.items.map((it, i) => `
      <div class="item">
        <div class="thumb ${it.type}">
          <!-- Ganti dengan foto produk: <img src="img/nama-file.jpg" alt="${it.name}"> -->
        </div>
        <div>
          <p class="item-name">${it.name}</p>
          <p class="item-variant">${it.variant}</p>
        </div>
      </div>
      ${single && o.status === "done"
        ? `<button class="btn btn-sm" data-reorder="${o.id}" data-item="${i}">Beli Lagi</button>`
        : ""}
    `).join("");

    return `
      <article class="order-card">
        <div class="order-head">
          <div>
            <p class="order-id">#${o.id}</p>
            <p class="order-date">${o.date} • ${o.items.length} produk</p>
          </div>
          <span class="badge ${st.cls}">${st.label}</span>
        </div>

        <div class="order-items ${single && o.status === "done" ? "single" : ""}">
          ${itemsHtml}
        </div>

        <div class="order-foot">
          <span>Total Pembayaran</span>
          <strong class="order-total">${formatRupiah(o.total)}</strong>
        </div>
      </article>
    `;
  }).join("");
}

/* ============ KERANJANG ============ */
let cartCount = 2;

function updateCartBadge() {
  const badge = $("#cartBadge");
  badge.textContent = cartCount;
  badge.classList.remove("bump");
  void badge.offsetWidth; // restart animasi
  badge.classList.add("bump");
}

/* ============ EVENT ============ */
// Tombol "Beli Lagi"
$("#ordersList").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-reorder]");
  if (!btn) return;

  const order = orders.find((o) => o.id === btn.dataset.reorder);
  const item = order.items[btn.dataset.item];

  cartCount += 1;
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
  showToast(`Ada ${cartCount} produk di keranjang`);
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
})();