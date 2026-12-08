/* ==========================================================
   Bellini Atelier & Boutique — script.js
   ========================================================== */

// ---------- Data produk ----------
// Ganti nama file gambar sesuai file yang kamu simpan di folder /img
const PRODUCTS = [
  { id: 1, cartId: "p1", category: "Pakaian", name: "Gaun Midi Satin Cerise",     desc: "Satin cair potongan bias • Cherry Cola",   price: 1490000, image: "images/koleksi1.jpg" },
  { id: 2, cartId: "bag-merlot", category: "Tas", name: "Tas Bahu Kulit Merlot",  desc: "Kulit sapi halus • Gesper perunggu",       price: 2150000, image: "images/koleksi2.jpg" },
  { id: 3, cartId: "heels-amarena", category: "Heels", name: "Slingback Patent Amarena", desc: "Hak 7 cm • Kulit kilap Cherry Cola", price: 1680000, image: "images/koleksi3.jpg" },
  { id: 4, cartId: "p2", category: "Pakaian", name: "Blus Lilit Beludru Bordeaux", desc: "Beludru sutra lembut • Lengan panjang",   price: 1120000, image: "images/koleksi4.jpg" },
];

// ---------- State ----------
const state = {
  filter: "semua",
  query: "",
  cart: window.BelliniCart.getCount(),
};

// ---------- Elemen ----------
const grid        = document.getElementById("productGrid");
const emptyState  = document.getElementById("emptyState");
const cartCount   = document.getElementById("cartCount");
const searchForm  = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const toastEl     = document.getElementById("toast");
const filterBtns  = document.querySelectorAll(".filter");
const navLinks    = document.querySelectorAll(".nav-link");

// ---------- Util ----------
const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID");

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function updateCart() {
  state.cart = window.BelliniCart.getCount();
  cartCount.textContent = state.cart;
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth; // restart animasi
  cartCount.classList.add("bump");
}

function animateAddButton(button) {
  button.classList.remove("bag-add-animation");
  void button.offsetWidth;
  button.classList.add("bag-add-animation");
}

// ---------- Render produk ----------
function render() {
  const q = state.query.trim().toLowerCase();

  const list = PRODUCTS.filter((p) => {
    const matchCat = state.filter === "semua" || p.category === state.filter;
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card">
        <div class="img-slot">
          <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()">
        </div>
        <div class="card-body">
          <span class="card-cat">${p.category}</span>
          <h3 class="card-title">${p.name}</h3>
          <p class="card-desc">${p.desc}</p>
          <p class="card-price">${formatRupiah(p.price)}</p>
          <button class="btn" data-add="${p.id}">Tambah ke Tas</button>
        </div>
      </article>`
    )
    .join("");

  emptyState.hidden = list.length > 0;
}

// ---------- Filter & navigasi ----------
function setFilter(value) {
  state.filter = value;

  filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === value));
  navLinks.forEach((l) => l.classList.toggle("active", l.dataset.nav === value || (value === "semua" && l.dataset.nav === "semua")));

  render();
}

// Tombol filter di bagian koleksi
filterBtns.forEach((btn) =>
  btn.addEventListener("click", () => setFilter(btn.dataset.filter))
);

// Semua elemen dengan data-nav (menu, kartu kategori, footer, tombol hero)
document.querySelectorAll("[data-nav]").forEach((el) =>
  el.addEventListener("click", () => {
    const target = el.dataset.nav;
    state.query = "";
    searchInput.value = "";
    setFilter(target);
  })
);

// ---------- Pencarian ----------
searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  state.query = searchInput.value;
  render();
  document.getElementById("koleksi").scrollIntoView({ behavior: "smooth" });
});

// ---------- Tambah ke tas ----------
grid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;

  const product = PRODUCTS.find((p) => p.id === Number(btn.dataset.add));
  window.BelliniCart.add({
    id: product.cartId,
    category: product.category,
    name: product.name,
    price: product.price,
    image: product.image,
  }, product.desc);
  updateCart();
  animateAddButton(btn);
  showToast(`${product.name} ditambahkan ke tas`);

  btn.textContent = "Ditambahkan";
  btn.classList.add("added");
  setTimeout(() => {
    btn.textContent = "Tambah ke Tas";
    btn.classList.remove("added");
  }, 1400);
});

// ---------- Tombol header ----------
document.getElementById("wishBtn").addEventListener("click", () => {
  showToast("Daftar favorit masih kosong");
});

// ---------- Init ----------
cartCount.textContent = state.cart;
render();