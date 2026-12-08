/* ==========================================================
   Bellini — Cherry Cola  |  script.js
   ========================================================== */

/* ---------- Data produk ----------
   Taruh foto di folder /images dengan nama sesuai field "image". */
const PRODUCTS = [
  // Pakaian
  { id: "p1", cat: "pakaian", sub: "gaun",   label: "Gaun",   size: "XS–L",  name: "Gaun Midi Satin Cerise",     desc: "Satin sutra potongan bias",      price: 1490000, image: "images/koleksi1.jpg" },
  { id: "p2", cat: "pakaian", sub: "atasan", label: "Atasan", size: "XS–L",  name: "Blus Lilit Beludru Bordeaux", desc: "Beludru sutra lembut",           price: 1120000, image: "images/koleksi4.jpg" },
  { id: "p3", cat: "pakaian", sub: "atasan", label: "Blazer", size: "S–XL",  name: "Blazer Sutra Crimson",        desc: "Potongan bahu terstruktur",      price: 1890000, image: "images/blazer.jpg" },
  { id: "p4", cat: "pakaian", sub: "rok",    label: "Rok",    size: "XS–L",  name: "Rok Midi Lipit Espresso",     desc: "Lipit halus satin berkilau",     price: 1250000, image: "images/rok.jpg" },

  // Tas
  { id: "t1", cat: "tas", label: "Tas Tangan", size: "Medium", name: "Tas Tangan Kulit Garnet",   desc: "Kulit sapi halus, hardware emas", price: 2150000, image: "images/koleksi2.jpg" },
  { id: "t2", cat: "tas", label: "Clutch",     size: "Small",  name: "Clutch Malam Merlot",       desc: "Kulit mengilap, tali rantai",     price: 1480000, image: "images/tas1.jpg" },
  { id: "t3", cat: "tas", label: "Tote",       size: "Large",  name: "Tote Harian Mahogani",      desc: "Muat laptop 14 inci",             price: 2790000, image: "images/tas2.jpg" },
  { id: "t4", cat: "tas", label: "Bahu",       size: "Small",  name: "Tas Bahu Mini Burgundy",    desc: "Kulit tekstur pebble",            price: 1920000, image: "images/tas3.jpg" },

  // Heels
  { id: "h1", cat: "heels", label: "Pumps",  size: "35–41", name: "Pumps Klasik Cherry",       desc: "Hak 7 cm, kulit suede",           price: 1680000, image: "images/koleksi3.jpg" },
  { id: "h2", cat: "heels", label: "Sandal", size: "35–41", name: "Sandal Tali Ankle Rosewood", desc: "Hak 5 cm, tali ankle",           price: 1390000, image: "images/heels1.jpg" },
  { id: "h3", cat: "heels", label: "Slingback", size: "35–41", name: "Slingback Satin Wine",   desc: "Hak 6 cm, satin berkilau",        price: 1580000, image: "images/heels2.jpg" },
  { id: "h4", cat: "heels", label: "Stiletto", size: "35–40", name: "Stiletto Noir Cherry",    desc: "Hak 9 cm, ujung runcing",         price: 1850000, image: "images/heels3.jpg" },
];

const SECTIONS = {
  pakaian: { grid: "gridPakaian", meta: "metaPakaian" },
  tas:     { grid: "gridTas",     meta: "metaTas" },
  heels:   { grid: "gridHeels",   meta: "metaHeels" },
};

/* ---------- State ---------- */
const state = {
  filter: "semua",   // filter chip Pakaian
  query: "",         // kata kunci pencarian
  cart: window.BelliniCart.getCount(),
  wishlist: new Set(),
};

/* ---------- Helpers ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

let toastTimer;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function bump(el) {
  el.classList.remove("bump");
  void el.offsetWidth; // restart animasi
  el.classList.add("bump");
}

function animateAddButton(button) {
  button.classList.remove("bag-add-animation");
  void button.offsetWidth;
  button.classList.add("bag-add-animation");
}

/* ---------- Render ---------- */
function mediaHTML(p) {
  // Jika foto belum ada, tampil placeholder bernama produk.
  return `
    <img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy"
         onerror="this.remove()" />
    <span class="placeholder" aria-hidden="true">${escapeHTML(p.name)}</span>`;
}

function cardHTML(p) {
  const liked = state.wishlist.has(p.id);
  return `
    <article class="card" data-id="${p.id}">
      <div class="card-media">
        ${mediaHTML(p)}
        <button class="wish" data-action="wish" aria-pressed="${liked}" aria-label="Simpan ke favorit">
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 20s-7-4.4-9-9.2C1.8 7.6 3.8 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.2 0 5.2 3.1 4 6.3C19 15.6 12 20 12 20Z"/></svg>
        </button>
      </div>
      <div class="card-body">
        <p class="meta">${p.label} • ${p.size}</p>
        <h3>${escapeHTML(p.name)}</h3>
        <p class="desc">${escapeHTML(p.desc)}</p>
        <p class="price">${rupiah(p.price)}</p>
        <div class="card-actions">
          <button class="btn btn-outline" data-action="detail">Lihat Detail</button>
          <button class="btn btn-solid" data-action="add">Tambah ke Tas</button>
        </div>
      </div>
    </article>`;
}

function matches(p) {
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  return [p.name, p.desc, p.label, p.cat].join(" ").toLowerCase().includes(q);
}

function render() {
  let totalShown = 0;

  Object.entries(SECTIONS).forEach(([cat, ids]) => {
    const all = PRODUCTS.filter((p) => p.cat === cat);
    let list = all.filter(matches);
    if (cat === "pakaian" && state.filter !== "semua") {
      list = list.filter((p) => p.sub === state.filter);
    }

    $("#" + ids.grid).innerHTML = list.map(cardHTML).join("");
    $("#" + ids.meta).textContent = `Kategori • ${list.length} produk`;
    $("#" + cat).hidden = state.query && list.length === 0;
    totalShown += list.length;
  });

  $("#emptyState").hidden = totalShown !== 0;
}

function updateCounters() {
  const cart = $("#cartCount");
  cart.textContent = state.cart;
  cart.hidden = state.cart === 0;

  const wish = $("#wishCount");
  wish.textContent = state.wishlist.size;
  wish.hidden = state.wishlist.size === 0;
}

/* ---------- Aksi ---------- */
function addToCart(product, button) {
  const categories = { pakaian: "Pakaian", tas: "Tas", heels: "Heels" };
  window.BelliniCart.add({
    id: product.id,
    category: categories[product.cat],
    name: product.name,
    price: product.price,
    image: product.image,
  }, `${product.label} • ${product.size}`);
  state.cart = window.BelliniCart.getCount();
  updateCounters();
  bump($("#cartCount"));
  if (button) {
    animateAddButton(button);
  }
  showToast(`${product.name} masuk ke tas`);
}

function toggleWish(id, btn) {
  const on = !state.wishlist.has(id);
  on ? state.wishlist.add(id) : state.wishlist.delete(id);
  btn.setAttribute("aria-pressed", on);
  updateCounters();
  bump($("#wishCount"));
}

let dialogProduct = null;
function openDetail(product) {
  dialogProduct = product;
  $("#dialogMedia").innerHTML = `<img src="${product.image}" alt="${escapeHTML(product.name)}" onerror="this.remove()" />`;
  $("#dialogMeta").textContent = `${product.label} • ${product.size}`;
  $("#dialogName").textContent = product.name;
  $("#dialogDesc").textContent = product.desc;
  $("#dialogPrice").textContent = rupiah(product.price);
  $("#detailDialog").showModal();
}

/* ---------- Event listeners ---------- */
// Klik pada kartu produk (event delegation)
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest(".card");
  const product = PRODUCTS.find((p) => p.id === card.dataset.id);

  switch (btn.dataset.action) {
    case "add":    addToCart(product, btn); break;
    case "detail":
      if (product.cat === "pakaian") {
        sessionStorage.setItem("selectedClothingProduct", JSON.stringify(product));
        window.location.href = `d.pakaian.html?id=${encodeURIComponent(product.id)}`;
      } else if (product.cat === "tas") {
        sessionStorage.setItem("selectedBagProduct", JSON.stringify(product));
        window.location.href = `d.tas.html?id=${encodeURIComponent(product.id)}`;
      } else if (product.cat === "heels") {
        sessionStorage.setItem("selectedHeelsProduct", JSON.stringify(product));
        window.location.href = `d.heels.html?id=${encodeURIComponent(product.id)}`;
      } else {
        openDetail(product);
      }
      break;
    case "wish":   toggleWish(product.id, btn); break;
  }
});

// Tombol tambah di dalam dialog
$("#dialogAdd").addEventListener("click", (event) => {
  if (!dialogProduct) {
    $("#detailDialog").close();
    return;
  }

  const button = event.currentTarget;
  button.disabled = true;
  addToCart(dialogProduct, button);
  setTimeout(() => {
    button.disabled = false;
    $("#detailDialog").close();
  }, 450);
});

// Tutup dialog saat klik backdrop
$("#detailDialog").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) e.currentTarget.close();
});

// Filter chip Pakaian
$("#chipsPakaian").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  $$(".chip", e.currentTarget).forEach((c) => c.classList.toggle("active", c === chip));
  state.filter = chip.dataset.filter;
  render();
});

// Pencarian
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.query = $("#searchInput").value;
  render();
});
$("#searchInput").addEventListener("input", (e) => {
  state.query = e.target.value;
  render();
});

// Ikon header
$("#wishBtn").addEventListener("click", () => {
  showToast(state.wishlist.size ? `${state.wishlist.size} produk di favorit` : "Belum ada produk favorit");
});

/* ---------- Menu aktif sesuai scroll ---------- */
const navLinks = $$(".main-nav a");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("active", a.dataset.section === entry.target.id));
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
["pakaian", "tas", "heels"].forEach((id) => observer.observe(document.getElementById(id)));

/* ---------- Init ---------- */
render();
updateCounters();