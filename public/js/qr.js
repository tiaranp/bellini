/* =========================================================
   Bellini - Halaman Pembayaran QRIS
   Fitur: QR dinamis (contoh), timer mundur, salin nominal,
          perbarui QR, dan tombol konfirmasi pembayaran.
   ========================================================= */

(() => {
  "use strict";

  // ---------- Konfigurasi ----------
  const DURATION_SECONDS = 15 * 60;     // masa berlaku QR: 15 menit
  const QR_SIZE = 25;                   // jumlah modul (25 x 25)

  // ---------- Elemen ----------
  const $ = (id) => document.getElementById(id);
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
  const totalAmount = discountedSubtotal + shippingCost;
  const qrCode = $("qrCode");
  const qrBox = $("qrBox");
  const qrExpired = $("qrExpired");
  const timerBox = $("timerBox");
  const timerValue = $("timerValue");
  const btnRefresh = $("btnRefresh");
  const btnRefreshExpired = $("btnRefreshExpired");
  const btnCopy = $("btnCopy");
  const btnCopyText = $("btnCopyText");
  const btnPaid = $("btnPaid");
  const btnPaidText = $("btnPaidText");
  const toast = $("toast");
  const checkoutUrl = new URL("checkout.html", window.location.href);

  if (promoCode === "BELLINI10") {
    checkoutUrl.searchParams.set("promo", "BELLINI10");
  }
  checkoutUrl.searchParams.set("payment", "qris");
  if (requestedShippingCost !== null) {
    checkoutUrl.searchParams.set("shipping", requestedShippingCost);
  }
  document.querySelector(".topbar__back").href = checkoutUrl.href;

  function renderOrderSummary() {
    const itemsList = document.querySelector(".items");
    const emptyMessage = $("qr-empty");
    emptyMessage.hidden = cartItems.length !== 0;
    btnPaid.disabled = cartItems.length === 0;

    cartItems.forEach((item) => {
      const row = document.createElement("li");
      row.className = "item";

      const imageContainer = document.createElement("div");
      imageContainer.className = "item__img";
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.name;
      imageContainer.append(image);

      const info = document.createElement("div");
      info.className = "item__info";
      const name = document.createElement("p");
      name.className = "item__name";
      name.textContent = item.name;
      const details = document.createElement("p");
      details.className = "item__meta";
      details.textContent = `${item.variant} • Qty ${item.qty}`;
      info.append(name, details);

      const price = document.createElement("p");
      price.className = "item__price";
      price.textContent = formatRupiah(item.price * item.qty);
      row.append(imageContainer, info, price);
      itemsList.insertBefore(row, emptyMessage);
    });

    $("qr-subtotal-label").textContent = `Subtotal (${totalQty} produk)`;
    $("qr-subtotal").textContent = formatRupiah(subtotal);
    $("qr-discount-row").hidden = discount === 0;
    $("qr-discount").textContent = "- " + formatRupiah(discount);
    $("qr-shipping").textContent = shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost);
    $("qr-shipping").classList.toggle("free", shippingCost === 0);
    $("qr-grand-total").textContent = formatRupiah(totalAmount);
    $("totalNominal").textContent = formatRupiah(totalAmount);
    $("guide-total").textContent = formatRupiah(totalAmount);
  }

  let remaining = DURATION_SECONDS;
  let intervalId = null;
  let toastTimeout = null;

  // ---------- Util ----------
  const pad = (n) => String(n).padStart(2, "0");

  // Generator angka acak dengan seed (supaya pola QR konsisten per "versi")
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- QR (visual contoh) ----------
  // CATATAN: ini hanya tampilan QR ilustrasi. Untuk QRIS asli,
  // string payload QRIS dari payment gateway (Midtrans/Xendit/dll)
  // harus dirender dengan library QR, mis. "qrcode.js".
  function renderQR(seed) {
    const rand = mulberry32(seed);
    const n = QR_SIZE;
    const grid = Array.from({ length: n }, () => Array(n).fill(false));
    const reserved = Array.from({ length: n }, () => Array(n).fill(false));

    // Pola penanda sudut (finder pattern) 7x7
    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r, cc = c0 + c;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          reserved[rr][cc] = true;
          const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const ring = r === 0 || r === 6 || c === 0 || c === 6;
          const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = inside && (ring || core);
        }
      }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    // Modul data acak
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!reserved[r][c]) grid[r][c] = rand() > 0.52;
      }
    }

    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c]) rects += `<rect x="${c}" y="${r}" width="1.02" height="1.02"/>`;
      }
    }

    qrCode.innerHTML =
      `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" fill="#1a1a1a" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
  }

  // ---------- Timer ----------
  function updateTimerDisplay() {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    timerValue.textContent = `${pad(m)}:${pad(s)}`;
  }

  function setExpired(isExpired) {
    timerBox.classList.toggle("is-expired", isExpired);
    qrBox.classList.toggle("is-expired", isExpired);
    qrExpired.hidden = !isExpired;
    btnPaid.disabled = isExpired || cartItems.length === 0;
  }

  function startTimer() {
    clearInterval(intervalId);
    remaining = DURATION_SECONDS;
    setExpired(false);
    updateTimerDisplay();

    intervalId = setInterval(() => {
      remaining -= 1;
      updateTimerDisplay();
      if (remaining <= 0) {
        clearInterval(intervalId);
        remaining = 0;
        updateTimerDisplay();
        setExpired(true);
      }
    }, 1000);
  }

  // ---------- Toast ----------
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  // ---------- Aksi ----------
  function refreshQR() {
    renderQR(Date.now());
    startTimer();
    showToast("Kode QR diperbarui");
  }

  async function copyAmount() {
    const text = String(totalAmount); // angka polos agar mudah ditempel
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Cadangan jika Clipboard API tidak tersedia
      const tmp = document.createElement("textarea");
      tmp.value = text;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    btnCopyText.textContent = "Tersalin!";
    showToast(`Nominal ${formatRupiah(totalAmount)} disalin`);
    setTimeout(() => (btnCopyText.textContent = "Salin Nominal"), 1800);
  }

  function confirmPaid() {
    btnPaid.disabled = true;
    btnPaidText.textContent = "Memeriksa pembayaran...";

    // Simulasi verifikasi. Ganti dengan fetch() ke backend Anda,
    // mis. GET /api/orders/BLN-2026-0842/status
    setTimeout(() => {
      clearInterval(intervalId);
      const successUrl = new URL("sukses.html", window.location.href);
      if (promoCode === "BELLINI10") {
        successUrl.searchParams.set("promo", promoCode);
      }
      if (shippingIsValid) {
        successUrl.searchParams.set("shipping", String(shippingCost));
      }
      successUrl.searchParams.set("payment", "qris");
      const orderId = searchParams.get("orderId");
      if (orderId) {
        successUrl.searchParams.set("orderId", orderId);
      }
      window.location.href = successUrl.href;
    }, 1600);
  }

  // ---------- Event ----------
  btnRefresh.addEventListener("click", refreshQR);
  btnRefreshExpired.addEventListener("click", refreshQR);
  btnCopy.addEventListener("click", copyAmount);
  btnPaid.addEventListener("click", confirmPaid);

  // ---------- Mulai ----------
  renderOrderSummary();
  renderQR(20260842);
  startTimer();
})();