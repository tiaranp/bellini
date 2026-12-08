// ===== Daftar bank =====
const BANKS = [
  "Bank Central Asia (BCA)",
  "Bank Mandiri",
  "Bank Negara Indonesia (BNI)",
  "Bank Rakyat Indonesia (BRI)",
  "Bank CIMB Niaga",
  "Bank Danamon",
  "Bank Permata",
  "Bank OCBC NISP",
  "Bank Syariah Indonesia (BSI)",
  "Bank Mega",
  "Jenius (BTPN)",
  "Bank Lainnya",
];

// ===== Elemen =====
const form = document.getElementById("paymentForm");
const bankEl = document.getElementById("bank");
const cardEl = document.getElementById("cardNumber");
const cvvEl = document.getElementById("cvv");
const cardNumberError = document.getElementById("cardNumberError");
const backBtn = document.getElementById("backBtn");
const submitBtn = form.querySelector(".btn--primary");

// ===== Isi dropdown bank =====
BANKS.forEach((name) => {
  const opt = document.createElement("option");
  opt.value = name;
  opt.textContent = name;
  bankEl.appendChild(opt);
});

// ===== Ikon Lucide =====
window.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();
});

// ===== Format nomor kartu: hanya angka, grup 4 digit =====
cardEl.addEventListener("input", () => {
  const digits = cardEl.value.replace(/\D/g, "").slice(0, 16);
  cardEl.value = digits.replace(/(.{4})/g, "$1 ").trim();
  cardEl.classList.remove("is-invalid");
  cardNumberError.textContent = "";
});

// ===== CVV: hanya angka =====
cvvEl.addEventListener("input", () => {
  cvvEl.value = cvvEl.value.replace(/\D/g, "").slice(0, 4);
  clearError(cvvEl, "cvvError");
});

bankEl.addEventListener("change", () => clearError(bankEl, "bankError"));

// ===== Validasi =====
function setError(input, errorId, message) {
  input.classList.add("is-invalid");
  document.getElementById(errorId).textContent = message;
}

function clearError(input, errorId) {
  input.classList.remove("is-invalid");
  document.getElementById(errorId).textContent = "";
}

function validate() {
  let valid = true;

  if (!bankEl.value) {
    setError(bankEl, "bankError", "Pilih nama bank Anda.");
    valid = false;
  }

  const cardDigits = cardEl.value.replace(/\D/g, "");
  if (cardDigits.length < 15 || cardDigits.length > 16) {
    setError(cardEl, "cardNumberError", "Masukkan nomor kartu 15–16 digit.");
    valid = false;
  }

  if (!/^\d{3,4}$/.test(cvvEl.value)) {
    setError(cvvEl, "cvvError", "Isi 3–4 digit CVV.");
    valid = false;
  }

  return valid;
}

// ===== Submit =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;

  submitBtn.disabled = true;
  submitBtn.querySelector("span").textContent = "Memproses...";

  const cardDigits = cardEl.value.replace(/\D/g, "");
  sessionStorage.setItem("savedCardLastFour", cardDigits.slice(-4));
  cardEl.value = "";
  cvvEl.value = "";

  setTimeout(() => {
    alert("Pendaftaran selesai!");
    window.location.href = "beranda.html";
  }, 800);
});

// ===== Kembali ke langkah 1 =====
backBtn.addEventListener("click", () => {
  // Ubah tujuan sesuai halaman Langkah 1 Anda
  window.location.href = "daftar1.html";
});