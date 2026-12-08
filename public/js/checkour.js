(() => {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID");
  const savedCardLastFour = sessionStorage.getItem("savedCardLastFour");
  if (savedCardLastFour && /^\d{4}$/.test(savedCardLastFour)) {
    const savedCardHint = $("#saved-card-hint");
    savedCardHint.textContent = `Kartu terdaftar berakhiran ${savedCardLastFour}. Masukkan nomor lengkap dan CVC untuk membayar.`;
    savedCardHint.hidden = false;
  }

  /* ---------- Ringkasan & total ---------- */
  const subtotal = $$(".item-price").reduce((sum, el) => sum + Number(el.dataset.price), 0);
  let shippingCost = 0;

  function updateTotals() {
    const total = subtotal + shippingCost;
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast("Periksa kembali kolom yang ditandai merah.", true);
      const first = $("input.invalid");
      if (first) first.focus();
      return;
    }

    const btn = $("#pay-btn");
    btn.disabled = true;
    $("#pay-label").textContent = "Memproses…";

    // Simulasi proses pembayaran — ganti dengan panggilan API sebenarnya
    setTimeout(() => {
      btn.disabled = false;
      updateTotals();
      $("#no-kartu").value = "";
      $("#expiry").value = "";
      $("#cvv").value = "";
      showToast("Pesanan berhasil dibuat. Terima kasih, " + $("#nama").value.split(" ")[0] + "!");
    }, 1400);
  });

  $$("input").forEach((el) => el.addEventListener("input", () => el.classList.remove("invalid")));

  updateTotals();
})();