/* =========================================================
   Bellini – Tas Belanja
   ========================================================= */

const FREE_SHIPPING_MIN = 1000000; // minimal belanja gratis ongkir
const SHIPPING_FEE = 25000;        // ongkir reguler jika belum memenuhi syarat
const PROMO_CODES = { BELLINI10: 0.10 }; // kode promo → persentase diskon

// ---------- Data produk ----------
let cart = window.BelliniCart.getItems();

let appliedPromo = null; // { code, rate }

// ---------- Elemen DOM ----------
const $ = (id) => document.getElementById(id);
const cartList = $("cart-list");
const cartEmpty = $("cart-empty");
const badge = $("cart-badge");
const countText = $("cart-count-text");
const shippingBanner = $("shipping-banner");
const shippingText = $("shipping-text");
const promoInput = $("promo-input");
const promoMsg = $("promo-msg");
const checkoutBtn = $("checkout-btn");

// ---------- Helper ----------
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// ---------- Render daftar produk ----------
function renderItems() {
  cartList.innerHTML = cart
    .map(
      (item, index) => `
    <article class="cart-item" data-index="${index}">
      <div class="item-image">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy"
             onerror="this.style.display='none'">
      </div>
      <div class="item-body">
        <div class="item-top">
          <span class="item-category">${escapeHTML(item.category)}</span>
          <button class="item-remove" data-action="remove" aria-label="Hapus ${escapeHTML(item.name)}">
            <i class="fa-regular fa-trash-can"></i> Hapus
          </button>
        </div>
        <h3 class="item-name">${escapeHTML(item.name)}</h3>
        <p class="item-variant">${escapeHTML(item.variant)}</p>
        <div class="item-bottom">
          <div class="qty">
            <button data-action="dec" aria-label="Kurangi jumlah" ${item.qty <= 1 ? "disabled" : ""}>
              <i class="fa-solid fa-minus"></i>
            </button>
            <span aria-live="polite">${item.qty}</span>
            <button data-action="inc" aria-label="Tambah jumlah">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
          <strong class="item-price">${rupiah(item.price * item.qty)}</strong>
        </div>
      </div>
    </article>`
    )
    .join("");
}

// ---------- Hitung & render ringkasan ----------
function renderSummary() {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const discount = appliedPromo ? Math.round(subtotal * appliedPromo.rate) : 0;
  const afterDiscount = subtotal - discount;
  const isFree = afterDiscount >= FREE_SHIPPING_MIN || subtotal === 0;
  const shipping = isFree ? 0 : SHIPPING_FEE;
  const total = afterDiscount + shipping;

  $("sum-subtotal").textContent = rupiah(subtotal);
  $("row-discount").hidden = discount === 0;
  $("sum-discount").textContent = "- " + rupiah(discount);
  $("sum-shipping").textContent = shipping === 0 ? "Gratis" : rupiah(shipping);
  $("sum-total").textContent = rupiah(total);

  badge.textContent = totalQty;
  badge.hidden = totalQty === 0;
  countText.textContent = totalQty
    ? `${totalQty} produk dalam tas belanja Bellini Anda`
    : "Tas belanja Anda masih kosong";

  // Banner gratis ongkir
  shippingBanner.hidden = cart.length === 0;
  shippingText.textContent = isFree
    ? "Selamat! Pesanan Anda memenuhi syarat gratis ongkir ke seluruh Indonesia."
    : `Belanja ${rupiah(FREE_SHIPPING_MIN - afterDiscount)} lagi untuk gratis ongkir ke seluruh Indonesia.`;

  // Tampilan kosong
  cartEmpty.hidden = cart.length !== 0;
  checkoutBtn.disabled = cart.length === 0;
}

function render() {
  renderItems();
  renderSummary();
}

// ---------- Aksi pada item (delegasi event) ----------
cartList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const index = Number(btn.closest(".cart-item").dataset.index);
  const item = cart[index];
  const action = btn.dataset.action;

  if (!item) {
    return;
  }
  if (action === "inc") window.BelliniCart.updateQuantity(index, item.qty + 1);
  if (action === "dec" && item.qty > 1) window.BelliniCart.updateQuantity(index, item.qty - 1);
  if (action === "remove") {
    window.BelliniCart.remove(index);
    showToast(`${item.name} dihapus dari tas belanja`);
  }
  cart = window.BelliniCart.getItems();
  render();
});

// ---------- Kode promo ----------
function applyPromo() {
  const code = promoInput.value.trim().toUpperCase();
  promoMsg.className = "promo-msg";

  if (!code) {
    promoMsg.textContent = "Masukkan kode promo terlebih dahulu.";
    promoMsg.classList.add("err");
    return;
  }
  if (PROMO_CODES[code]) {
    appliedPromo = { code, rate: PROMO_CODES[code] };
    promoMsg.textContent = `Kode ${code} diterapkan: diskon ${PROMO_CODES[code] * 100}%.`;
    promoMsg.classList.add("ok");
  } else {
    appliedPromo = null;
    promoMsg.textContent = "Kode promo tidak valid.";
    promoMsg.classList.add("err");
  }
  renderSummary();
}

$("promo-btn").addEventListener("click", applyPromo);
promoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyPromo();
});

// ---------- Checkout ----------
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    return;
  }

  const checkoutUrl = new URL("checkout.html", window.location.href);
  if (appliedPromo) {
    checkoutUrl.searchParams.set("promo", appliedPromo.code);
  }
  window.location.href = checkoutUrl.href;
});

// ---------- Mulai ----------
render();