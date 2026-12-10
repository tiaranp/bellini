const form = document.getElementById("registerForm");
const isEditingProfile = new URLSearchParams(window.location.search).get("edit") === "profile";

if (isEditingProfile) {
  const savedRegistration = sessionStorage.getItem("registerStep1");
  if (savedRegistration) {
    try {
      const registration = JSON.parse(savedRegistration);
      ["nama", "email", "telepon", "alamat"].forEach((field) => {
        if (typeof registration[field] === "string") {
          form[field].value = registration[field];
        }
      });
    } catch (error) {
      console.error("Data profil tersimpan tidak dapat dibaca.", error);
    }
  }

  document.querySelector(".title").textContent = "Edit Profil";
  form.querySelector(".btn").firstChild.textContent = "Simpan Perubahan ";
}

const rules = {
  nama: (v) => (v.trim().length < 3 ? "Nama minimal 3 karakter." : ""),
  email: (v) =>
    /^[^\s@]+@gmail\.com$/i.test(v.trim()) ? "" : "Gunakan alamat Gmail yang valid.",
  telepon: (v) =>
    /^(\+62|62|0)8[0-9]{8,11}$/.test(v.replace(/[\s-]/g, ""))
      ? ""
      : "Nomor telepon tidak valid (contoh: +62 812-3456-7890).",
  alamat: (v) => (v.trim().length < 10 ? "Alamat terlalu singkat." : ""),
  password: (v) => (v.length < 8 ? "Password minimal 8 karakter." : ""),
  konfirmasi: (v) =>
    v !== form.password.value ? "Konfirmasi password tidak sama." : "",
};

function validateField(name) {
  const input = form[name];
  const message = rules[name](input.value);
  const field = input.closest(".field");
  field.classList.toggle("invalid", Boolean(message));
  field.querySelector(".error").textContent = message;
  return !message;
}

// Validasi saat user selesai mengisi
Object.keys(rules).forEach((name) => {
  form[name].addEventListener("blur", () => validateField(name));
  form[name].addEventListener("input", () => {
    if (form[name].closest(".field").classList.contains("invalid")) validateField(name);
  });
});

// Tampilkan / sembunyikan password
document.querySelectorAll(".toggle-pass").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
  });
});

// Submit
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const allValid = Object.keys(rules).map(validateField).every(Boolean);
  if (!allValid) {
    form.querySelector(".invalid input, .invalid textarea")?.focus();
    return;
  }

  // Simpan data langkah 1 untuk dipakai di langkah 2
  const data = {
    nama: form.nama.value.trim(),
    email: form.email.value.trim(),
    telepon: form.telepon.value.trim(),
    alamat: form.alamat.value.trim(),
  };
  sessionStorage.setItem("registerStep1", JSON.stringify(data));
  localStorage.setItem("belliniProfile", JSON.stringify(data));

  // Ganti dengan halaman langkah 2 milikmu
  window.location.href = isEditingProfile ? "profile.html" : "login.html";
});