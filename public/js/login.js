const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const toggleBtn = document.getElementById("togglePassword");

/* ---------- Tampilkan / sembunyikan password ---------- */
toggleBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";

  toggleBtn.classList.toggle("is-visible", isHidden);
  toggleBtn.setAttribute("aria-pressed", String(isHidden));
  toggleBtn.setAttribute(
    "aria-label",
    isHidden ? "Sembunyikan password" : "Tampilkan password"
  );
});

/* ---------- Validasi ---------- */
function setError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.toggle("invalid", Boolean(message));
}

function validateEmail() {
  const value = emailInput.value.trim();
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) {
    setError(emailInput, emailError, "Email wajib diisi.");
    return false;
  }
  if (!pattern.test(value)) {
    setError(emailInput, emailError, "Format email tidak valid.");
    return false;
  }
  setError(emailInput, emailError, "");
  return true;
}

function validatePassword() {
  const value = passwordInput.value;

  if (!value) {
    setError(passwordInput, passwordError, "Password wajib diisi.");
    return false;
  }
  if (value.length < 6) {
    setError(passwordInput, passwordError, "Password minimal 6 karakter.");
    return false;
  }
  setError(passwordInput, passwordError, "");
  return true;
}

emailInput.addEventListener("blur", validateEmail);
passwordInput.addEventListener("blur", validatePassword);
emailInput.addEventListener("input", () => emailInput.classList.contains("invalid") && validateEmail());
passwordInput.addEventListener("input", () => passwordInput.classList.contains("invalid") && validatePassword());

/* ---------- Submit ---------- */
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const emailOk = validateEmail();
  const passwordOk = validatePassword();
  if (!emailOk || !passwordOk) return;

  const submitBtn = form.querySelector(".btn-primary");
  submitBtn.disabled = true;
  submitBtn.textContent = "Memproses...";

  const payload = {
    email: emailInput.value.trim(),
    password: passwordInput.value,
  };

  // TODO: ganti bagian ini dengan request ke backend kamu, misalnya:
  // fetch("/api/login", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // })
  console.log("Data login:", { email: payload.email });

  setTimeout(() => {
    window.BelliniAuth.completeAuthentication();
    alert("Login berhasil (simulasi).");
    window.location.href = window.BelliniAuth.getReturnTo();
  }, 800);
});