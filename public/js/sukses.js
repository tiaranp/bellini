"use strict";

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
const paymentMethods = {
  card: "Kartu Kredit / Debit",
  va: "Virtual Account",
  qris: "QRIS & Dompet Digital",
};

function isStoredOrder(order) {
  return (
    order !== null &&
    typeof order === "object" &&
    typeof order.id === "string" &&
    typeof order.date === "string" &&
    typeof order.payment === "string" &&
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
      return null;
    }

    return orders;
  } catch (error) {
    console.error("Riwayat pesanan tersimpan tidak dapat dibaca.", error);
    return null;
  }
}

function saveCompletedOrder() {
  const id = checkoutParams.get("orderId") || sessionStorage.getItem("belliniPendingOrderId");
  if (!id || !/^BLN-\d{4}-\d+$/.test(id) || cartItems.length === 0) {
    return null;
  }

  const orders = readOrderHistory();
  if (orders === null) {
    return null;
  }

  const existingOrder = orders.find((savedOrder) => savedOrder.id === id);
  if (existingOrder) {
    return existingOrder;
  }

  const order = {
    id,
    date: new Date().toISOString(),
    payment: paymentMethods[checkoutParams.get("payment")] || "Metode pembayaran lainnya",
    status: "packing",
    items: cartItems.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      variant: item.variant,
      price: item.price,
      qty: item.qty,
      image: item.image,
    })),
    total: totalPaid,
  };

  orders.unshift(order);
  localStorage.setItem("belliniOrderHistory", JSON.stringify(orders));
  return order;
}

const savedOrder = saveCompletedOrder();
const order = {
  number: savedOrder ? `#${savedOrder.id}` : "Nomor pesanan tidak tersedia",
  date: savedOrder ? savedOrder.date : new Date().toISOString(),
  payment: savedOrder
    ? savedOrder.payment
    : paymentMethods[checkoutParams.get("payment")] || "Metode pembayaran lainnya",
  status: "Lunas • Dikemas",
  tracking: [
    { title: "Pembayaran dikonfirmasi", time: "Baru saja", done: true },
    { title: "Pesanan dikemas", time: "Menunggu", done: false },
    { title: "Diserahkan ke kurir", time: "Menunggu", done: false },
    { title: "Dalam perjalanan", time: "Menunggu", done: false },
    { title: "Pesanan tiba", time: "Menunggu", done: false },
  ],
};

function getShippingInfo() {
  const savedShippingInfo = sessionStorage.getItem("belliniShippingInfo");
  if (!savedShippingInfo) {
    return null;
  }

  try {
    const shippingInfo = JSON.parse(savedShippingInfo);
    if (
      shippingInfo &&
      typeof shippingInfo.name === "string" &&
      typeof shippingInfo.phone === "string" &&
      typeof shippingInfo.address === "string" &&
      typeof shippingInfo.method === "string" &&
      typeof shippingInfo.eta === "string"
    ) {
      return shippingInfo;
    }

    console.error("Informasi pengiriman tersimpan memiliki format yang tidak valid.");
  } catch (error) {
    console.error("Informasi pengiriman tersimpan tidak dapat dibaca.", error);
  }

  return null;
}

/* ====== RENDER ====== */
function render() {
  $("orderNo").textContent = order.number;
  $("orderDate").textContent = tanggal(order.date);
  $("payMethod").textContent = order.payment;
  $("orderStatus").textContent = order.status;

  const shippingInfo = getShippingInfo();
  $("shipName").textContent = shippingInfo?.name || "Informasi pengiriman tidak tersedia";
  $("shipPhone").textContent = shippingInfo?.phone || "—";
  $("shipAddr").textContent = shippingInfo?.address || "Alamat tidak tersedia.";
  $("shipEta").textContent = shippingInfo
    ? `${shippingInfo.method} • ${shippingInfo.eta}`
    : "Metode pengiriman tidak tersedia.";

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

$("btnShop").addEventListener("click", () => {
  window.location.href = "koleksi.html";
});
$("btnBack").addEventListener("click", (e) => { e.preventDefault(); showToast("Kembali ke beranda…"); });

render();