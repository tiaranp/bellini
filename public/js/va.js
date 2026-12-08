/* ===== Data ===== */
const BANKS = {
  bca:     { name: "BCA Virtual Account",     va: "8801 0812 8490 3310" },
  mandiri: { name: "Mandiri Virtual Account", va: "8908 1234 5678 9012" },
  bni:     { name: "BNI Virtual Account",     va: "8810 0812 8490 3310" },
  bri:     { name: "BRI Virtual Account",     va: "2630 0812 8490 3310" },
};

const GUIDES = {
  mbanking: [
    "Masuk ke aplikasi mobile banking bank pilihan Anda.",
    "Pilih menu Transfer > Virtual Account dan tempel nomor di atas.",
    "Periksa nama penerima Bellini Atelier & Boutique serta nominal {amount}.",
    "Masukkan PIN m-Banking untuk menyelesaikan pembayaran.",
  ],
  atm: [
    "Masukkan kartu ATM dan PIN Anda pada mesin ATM.",
    "Pilih menu Transaksi Lainnya > Transfer > Virtual Account.",
    "Masukkan nomor Virtual Account di atas, lalu periksa nominal {amount}.",
    "Konfirmasi transaksi dan simpan struk sebagai bukti pembayaran.",
  ],
};

const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const cartItems = window.BelliniCart.getItems();
const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
const searchParams = new URLSearchParams(window.location.search);
const promoCode = searchParams.get("promo");
const discount = promoCode === "BELLINI10" ? Math.round(subtotal * 0.1) : 0;
const discountedSubtotal = subtotal - discount;
const regularShippingCost = discountedSubtotal >= 1000000 || subtotal === 0 ? 0 : 25000;
const requestedShippingCost = searchParams.get("shipping");
const validShippingCosts = [regularShippingCost, 35000];
const shippingIsValid = requestedShippingCost === null
  || validShippingCosts.includes(Number(requestedShippingCost));
const shippingCost = requestedShippingCost === null || !shippingIsValid
  ? regularShippingCost
  : Number(requestedShippingCost);
const TOTAL = discountedSubtotal + shippingCost;

/* ===== Elemen ===== */
const bankTabs    = document.getElementById("bankTabs");
const bankName    = document.getElementById("bankName");
const vaNumber    = document.getElementById("vaNumber");
const vaAmount    = document.getElementById("vaAmount");
const guideToggle = document.getElementById("guideToggle");
const guideList   = document.getElementById("guideList");
const countdown   = document.getElementById("countdown");
const timerBox    = document.querySelector(".timer");
const toast       = document.getElementById("toast");
const paidBtn     = document.getElementById("paidBtn");
const paidBtnText = document.getElementById("paidBtnText");
const vaError     = document.getElementById("va-error");

let currentGuide = "mbanking";

function renderOrderSummary() {
  const itemsList = document.querySelector(".items");
  const emptyMessage = document.getElementById("va-empty");
  emptyMessage.hidden = cartItems.length !== 0;

  cartItems.forEach((item) => {
    const row = document.createElement("li");
    row.className = "item";

    const thumb = document.createElement("div");
    thumb.className = "thumb";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    thumb.append(image);

    const info = document.createElement("div");
    info.className = "item-info";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const variant = document.createElement("span");
    variant.textContent = `${item.variant} • Qty ${item.qty}`;
    info.append(name, variant);

    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = formatRupiah(item.price * item.qty);
    row.append(thumb, info, price);
    itemsList.insertBefore(row, emptyMessage);
  });

  document.getElementById("va-subtotal-label").textContent = `Subtotal (${totalQty} produk)`;
  document.getElementById("va-subtotal").textContent = formatRupiah(subtotal);
  document.getElementById("va-discount-row").hidden = discount === 0;
  document.getElementById("va-discount").textContent = "- " + formatRupiah(discount);
  document.getElementById("va-shipping").textContent =
    shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost);
  document.getElementById("va-total").textContent = formatRupiah(TOTAL);

  if (!shippingIsValid) {
    vaError.hidden = false;
    vaError.textContent = "Pilihan ongkir tidak valid. Kembali ke checkout dan pilih ulang metode pengiriman.";
    paidBtn.disabled = true;
  } else if (cartItems.length === 0) {
    vaError.hidden = false;
    vaError.textContent = "Keranjang Anda kosong. Silakan pilih produk terlebih dahulu.";
    paidBtn.disabled = true;
  }
}

const checkoutUrl = new URL("checkout.html", window.location.href);
if (promoCode === "BELLINI10") {
  checkoutUrl.searchParams.set("promo", promoCode);
}
checkoutUrl.searchParams.set("payment", "va");
if (requestedShippingCost !== null && shippingIsValid) {
  checkoutUrl.searchParams.set("shipping", requestedShippingCost);
}
document.querySelector(".back-link").href = checkoutUrl.href;

/* ===== Pilih bank ===== */
bankTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".bank-tab");
  if (!btn) return;

  bankTabs.querySelectorAll(".bank-tab").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  const bank = BANKS[btn.dataset.bank];
  bankName.textContent = bank.name;
  vaNumber.textContent = bank.va;
});

/* ===== Petunjuk transfer ===== */
function renderGuide() {
  guideList.innerHTML = "";
  GUIDES[currentGuide].forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text.replace("{amount}", formatRupiah(TOTAL));
    guideList.appendChild(li);
  });
}

guideToggle.addEventListener("click", (e) => {
  const btn = e.target.closest(".toggle-btn");
  if (!btn) return;

  guideToggle.querySelectorAll(".toggle-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentGuide = btn.dataset.type;
  renderGuide();
});

/* ===== Salin ===== */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copyText(text, button, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Cadangan untuk browser yang belum mendukung Clipboard API
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
  const original = button.innerHTML;
  button.classList.add("copied");
  button.textContent = "Tersalin";
  showToast(message);
  setTimeout(() => {
    button.classList.remove("copied");
    button.innerHTML = original;
  }, 1500);
}

document.getElementById("copyVa").addEventListener("click", (e) => {
  const raw = vaNumber.textContent.replace(/\s/g, "");
  copyText(raw, e.currentTarget, "Nomor Virtual Account disalin");
});

document.getElementById("copyAmount").addEventListener("click", (e) => {
  copyText(String(TOTAL), e.currentTarget, "Nominal transfer disalin");
});

/* ===== Hitung mundur 24 jam ===== */
let remaining = 23 * 3600 + 59 * 60 + 12; // 23:59:12

function tick() {
  const h = String(Math.floor(remaining / 3600)).padStart(2, "0");
  const m = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  countdown.textContent = `${h}:${m}:${s}`;

  timerBox.classList.toggle("urgent", remaining < 3600);

  if (remaining <= 0) {
    clearInterval(timerId);
    paidBtn.disabled = true;
    paidBtnText.textContent = "Waktu Pembayaran Habis";
    return;
  }
  remaining--;
}
const timerId = setInterval(tick, 1000);
tick();

/* ===== Tombol "Saya Sudah Membayar" ===== */
paidBtn.addEventListener("click", () => {
  if (cartItems.length === 0 || !shippingIsValid) {
    return;
  }
  paidBtn.disabled = true;
  paidBtnText.textContent = "Memeriksa pembayaran...";

  // Simulasi pengecekan; ganti dengan request ke server Anda
  setTimeout(() => {
    const successUrl = new URL("sukses.html", window.location.href);
    if (promoCode === "BELLINI10") {
      successUrl.searchParams.set("promo", promoCode);
    }
    if (shippingIsValid) {
      successUrl.searchParams.set("shipping", String(shippingCost));
    }
    successUrl.searchParams.set("payment", "va");
    window.location.href = successUrl.href;
  }, 1800);
});

/* ===== Mulai ===== */
renderOrderSummary();
renderGuide();