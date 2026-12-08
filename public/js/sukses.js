"use strict";

/* ====== DATA PESANAN (ganti sesuai kebutuhan / ambil dari API) ====== */
const order = {
  number: "#BLN-2026-0842",
  date: "2026-12-08",
  payment: "Virtual Account / QRIS",
  status: "Lunas • Dikemas",
  shipping: {
    name: "Nadia Kusuma",
    phone: "+62 812-8490-3310",
    address: "Jl. Kemang Raya No. 48, Jakarta Selatan 12730",
    eta: "Estimasi tiba dalam 2–3 hari kerja",
  },
  tracking: [
    { title: "Pembayaran dikonfirmasi", time: "08 Des 2026, 10:12", done: true },
    { title: "Pesanan dikemas", time: "08 Des 2026, 11:30", done: true },
    { title: "Diserahkan ke kurir", time: "Menunggu", done: false },
    { title: "Dalam perjalanan", time: "Menunggu", done: false },
    { title: "Pesanan tiba", time: "Estimasi 10–11 Des 2026", done: false },
  ],
};

/* ====== HELPER ====== */
const $ = (id) => document.getElementById(id);
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const tanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const cartItems = window.BelliniCart.getItems();
const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
const checkoutParams = new URLSearchParams(window.location.search);
const promoCode = checkoutParams.get("promo");
const discount = promoCode === "BELLINI10" ? Math.round(subtotal * 0.1) : 0;
const discountedSubtotal = subtotal - discount;
const regularShippingCost = discountedSubtotal >= 1000000 || subtotal === 0 ? 0 : 25000;
const requestedShippingCost = checkoutParams.get("shipping");
const validShippingCosts = [regularShippingCost, 35000];
const shippingIsValid = requestedShippingCost === null
  || validShippingCosts.includes(Number(requestedShippingCost));
const shippingCost = requestedShippingCost === null || !shippingIsValid
  ? regularShippingCost
  : Number(requestedShippingCost);
const totalPaid = discountedSubtotal + shippingCost;

/* ====== RENDER ====== */
function render() {
  $("orderNo").textContent = order.number;
  $("orderDate").textContent = tanggal(order.date);
  const paymentMethods = {
    card: "Kartu Kredit / Debit",
    va: "Virtual Account",
    qris: "QRIS & Dompet Digital",
  };
  $("payMethod").textContent = paymentMethods[checkoutParams.get("payment")] || order.payment;
  $("orderStatus").textContent = order.status;

  $("shipName").textContent = order.shipping.name;
  $("shipPhone").textContent = order.shipping.phone;
  $("shipAddr").textContent = order.shipping.address;
  $("shipEta").textContent = order.shipping.eta;

  const itemList = $("itemList");
  itemList.replaceChildren();
  if (cartItems.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "item-empty";
    emptyMessage.textContent = "Rincian produk tidak tersedia.";
    itemList.append(emptyMessage);
  }

  cartItems.forEach((item) => {
    const row = document.createElement("li");
    row.className = "item";

    const thumbnail = document.createElement("div");
    thumbnail.className = "item__thumb";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    thumbnail.append(image);

    const info = document.createElement("div");
    info.className = "item__info";
    const name = document.createElement("div");
    name.className = "item__name";
    name.textContent = item.name;
    const details = document.createElement("div");
    details.className = "item__meta";
    details.textContent = `${item.variant} • Qty ${item.qty}`;
    info.append(name, details);

    const price = document.createElement("div");
    price.className = "item__price";
    price.textContent = rupiah(item.price * item.qty);
    row.append(thumbnail, info, price);
    itemList.append(row);
  });

  $("totalPaid").textContent = rupiah(totalPaid);

  $("trackNo").textContent = order.number;
  $("timeline").innerHTML = order.tracking
    .map((t) => `<li class="${t.done ? "done" : ""}">${t.title}<small>${t.time}</small></li>`)
    .join("");
}

/* ====== INTERAKSI ====== */
const modal = $("trackModal");
const toast = $("toast");
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
}

function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

$("btnTrack").addEventListener("click", openModal);
$("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

$("btnShop").addEventListener("click", () => showToast("Mengarahkan ke katalog Bellini…"));
$("btnBack").addEventListener("click", (e) => { e.preventDefault(); showToast("Kembali ke beranda…"); });

render();