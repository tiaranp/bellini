(() => {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID");
  const cartItems = window.BelliniCart.getItems();
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const checkoutParams = new URLSearchParams(window.location.search);
  const promoCode = checkoutParams.get("promo");
  const discountRate = promoCode === "BELLINI10" ? 0.1 : 0;
  const discount = Math.round(subtotal * discountRate);
  const discountedSubtotal = subtotal - discount;
  const regularShippingCost = discountedSubtotal >= 1000000 || subtotal === 0 ? 0 : 25000;
  const requestedShippingCost = new URLSearchParams(window.location.search).get("shipping");
  const validShippingCosts = [regularShippingCost, 35000];
  const shippingIsValid = requestedShippingCost === null
    || validShippingCosts.includes(Number(requestedShippingCost));
  const initialShippingCost = requestedShippingCost === null || !shippingIsValid
    ? regularShippingCost
    : Number(requestedShippingCost);
  const savedCardLastFour = sessionStorage.getItem("savedCardLastFour");
  if (savedCardLastFour && /^\d{4}$/.test(savedCardLastFour)) {
    const savedCardHint = $("#saved-card-hint");
    savedCardHint.textContent = `Kartu terdaftar berakhiran ${savedCardLastFour}. Masukkan nomor lengkap dan CVC untuk membayar.`;
    savedCardHint.hidden = false;
  }

  /* ---------- Ringkasan & total ---------- */
  const itemList = $(".items");
  const emptyMessage = $("#checkout-empty");
  const regularShippingInput = $('input[name="shipping"][value="0"]');
  const regularShippingLabel = regularShippingInput.closest(".option");
  let shippingCost = initialShippingCost;

  function renderItems() {
    itemList.querySelectorAll(".item").forEach((item) => item.remove());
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
      const variant = document.createElement("small");
      variant.textContent = `${item.variant} • Qty ${item.qty}`;
      info.append(name, variant);

      const price = document.createElement("span");
      price.className = "mono item-price";
      price.textContent = formatRupiah(item.price * item.qty);
      row.append(thumb, info, price);
      itemList.insertBefore(row, emptyMessage);
    });

    $("#subtotal-label").textContent = `Subtotal (${totalQty} produk)`;
    $("#discount-row").hidden = discount === 0;
    $("#discount").textContent = "- " + formatRupiah(discount);
    regularShippingInput.value = String(regularShippingCost);
    regularShippingLabel.querySelector(".price").textContent =
      regularShippingCost === 0 ? "Gratis" : formatRupiah(regularShippingCost);
    $$('input[name="shipping"]').forEach((input) => {
      const isSelected = Number(input.value) === shippingCost;
      input.checked = isSelected;
      input.closest(".option").classList.toggle("selected", isSelected);
    });
    $("#pay-btn").disabled = cartItems.length === 0;
    if (!shippingIsValid) {
      showToast("Pilihan ongkir tidak valid. Ongkir reguler diterapkan.", true);
    }
  }

  function updateTotals() {
    const total = discountedSubtotal + shippingCost;
    $("#subtotal").textContent = formatRupiah(subtotal);
    $("#ongkir").textContent = shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost);
    $("#total").textContent = formatRupiah(total);
    $("#pay-label").textContent = "Bayar " + formatRupiah(total);
  }

  /* ---------- Pilihan pengiriman ---------- */
  $$('input[name="shipping"]').forEach((input) => {
    input.addEventListener("change", () => {
      $$(".option-ship").forEach((el) => el.classList.remove("selected"));
      input.closest(".option").classList.add("selected");
      shippingCost = Number(input.value);
      updateTotals();
    });
  });

  /* ---------- Pilihan pembayaran ---------- */
  $$('input[name="payment"]').forEach((input) => {
    input.addEventListener("change", () => {
      $$(".option-pay").forEach((el) => el.classList.remove("selected"));
      input.closest(".option").classList.add("selected");
    });
  });
  const requestedPaymentMethod = checkoutParams.get("payment");
  const selectedPaymentInput = $$('input[name="payment"]').find(
    (input) => input.value === requestedPaymentMethod
  );
  if (selectedPaymentInput) {
    selectedPaymentInput.checked = true;
    selectedPaymentInput.closest(".option").classList.add("selected");
    $$(".option-pay").filter((option) => option !== selectedPaymentInput.closest(".option"))
      .forEach((option) => option.classList.remove("selected"));
  }

  /* ---------- Format input kartu ---------- */
  const digitsOnly = (v) => v.replace(/\D/g, "");

  $("#no-kartu").addEventListener("input", (e) => {
    e.target.value = digitsOnly(e.target.value).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  });

  $("#expiry").addEventListener("input", (e) => {
    const d = digitsOnly(e.target.value).slice(0, 4);
    e.target.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  });

  $("#cvv").addEventListener("input", (e) => {
    e.target.value = digitsOnly(e.target.value).slice(0, 4);
  });

  $("#kodepos").addEventListener("input", (e) => {
    e.target.value = digitsOnly(e.target.value).slice(0, 5);
  });

  /* ---------- Gambar produk gagal dimuat ---------- */
  $$(".thumb img").forEach((img) => {
    img.addEventListener("error", () => img.remove()); // tersisa latar gradien
  });

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg, isError = false) {
    toast.textContent = msg;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  /* ---------- Validasi & submit ---------- */
  const form = $("#checkout-form");

  function validate() {
    let valid = true;
    $$("input.invalid").forEach((el) => el.classList.remove("invalid"));

    const mark = (el) => { el.classList.add("invalid"); valid = false; };

    ["#nama", "#telepon", "#alamat", "#kota"].forEach((sel) => {
      if (!$(sel).value.trim()) mark($(sel));
    });
    if (digitsOnly($("#kodepos").value).length !== 5) mark($("#kodepos"));

    const method = $('input[name="payment"]:checked').value;
    if (method === "card") {
      if (digitsOnly($("#no-kartu").value).length < 15) mark($("#no-kartu"));
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test($("#expiry").value)) mark($("#expiry"));
      if (digitsOnly($("#cvv").value).length < 3) mark($("#cvv"));
    }
    return valid;
  }

  function saveShippingInfo() {
    const shippingOption = $('input[name="shipping"]:checked');
    const shippingMethods = {
      "0": { name: "Reguler Butik", eta: "Estimasi 2–3 hari kerja" },
      "35000": { name: "Ekspres Prioritas", eta: "Tiba besok sebelum 18.00" },
    };
    const shippingMethod = shippingMethods[shippingOption.value];

    if (!shippingMethod) {
      showToast("Pilih metode pengiriman yang valid.", true);
      return false;
    }

    sessionStorage.setItem("belliniShippingInfo", JSON.stringify({
      name: $("#nama").value.trim(),
      phone: $("#telepon").value.trim(),
      address: [
        $("#alamat").value.trim(),
        $("#kota").value.trim(),
        $("#kodepos").value.trim(),
      ].join(", "),
      method: shippingMethod.name,
      eta: shippingMethod.eta,
    }));

    return true;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      showToast("Keranjang Anda kosong. Silakan pilih produk terlebih dahulu.", true);
      return;
    }
    if (!validate()) {
      showToast("Periksa kembali kolom yang ditandai merah.", true);
      const first = $("input.invalid");
      if (first) first.focus();
      return;
    }

    if (!saveShippingInfo()) {
      return;
    }

    const method = $('input[name="payment"]:checked').value;
    const orderId = `BLN-${new Date().getFullYear()}-${Date.now()}`;
    sessionStorage.setItem("belliniPendingOrderId", orderId);

    if (method === "va") {
      const vaUrl = new URL("va.html", window.location.href);
      if (discountRate > 0) {
        vaUrl.searchParams.set("promo", promoCode);
      }
      vaUrl.searchParams.set("shipping", String(shippingCost));
      vaUrl.searchParams.set("orderId", orderId);
      window.location.href = vaUrl.href;
      return;
    }

    if (method === "qris") {
      const qrUrl = new URL("qr.html", window.location.href);
      if (discountRate > 0) {
        qrUrl.searchParams.set("promo", promoCode);
      }
      qrUrl.searchParams.set("shipping", String(shippingCost));
      qrUrl.searchParams.set("orderId", orderId);
      window.location.href = qrUrl.href;
      return;
    }

    const successUrl = new URL("sukses.html", window.location.href);
    if (discountRate > 0) {
      successUrl.searchParams.set("promo", promoCode);
    }
    successUrl.searchParams.set("shipping", String(shippingCost));
    successUrl.searchParams.set("payment", "card");
    successUrl.searchParams.set("orderId", orderId);

    const btn = $("#pay-btn");
    btn.disabled = true;
    $("#pay-label").textContent = "Memproses…";

    // Simulasi proses pembayaran — ganti dengan panggilan API sebenarnya
    setTimeout(() => {
      $("#no-kartu").value = "";
      $("#expiry").value = "";
      $("#cvv").value = "";
      window.location.href = successUrl.href;
    }, 1400);
  });

  $$("input").forEach((el) => el.addEventListener("input", () => el.classList.remove("invalid")));

  renderItems();
  updateTotals();
})();