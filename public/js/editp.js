/* ==========================================================
   Bellini – Halaman Edit Profil
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form        = document.getElementById("profileForm");
  const fullName    = document.getElementById("fullName");
  const email       = document.getElementById("email");
  const phone       = document.getElementById("phone");
  const birthdate   = document.getElementById("birthdate");
  const newPass     = document.getElementById("newPassword");
  const confirmPass = document.getElementById("confirmPassword");

  const profileName  = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const initialsEl   = document.getElementById("avatarInitials");
  const avatarImg    = document.getElementById("avatarImg");
  const photoInput   = document.getElementById("photoInput");
  const photoBtn     = document.getElementById("photoBtn");
  const photoHint    = document.getElementById("photoHint");
  const toast        = document.getElementById("toast");
  const PHOTO_STORAGE_KEY = "belliniProfilePhoto";

  /* ---------- Helper ---------- */
  function getProfileData() {
    const savedProfile =
      localStorage.getItem("belliniProfile") ||
      sessionStorage.getItem("registerStep1");
    if (!savedProfile) {
      return null;
    }

    try {
      const profile = JSON.parse(savedProfile);
      if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
        console.error("Data profil tersimpan memiliki format yang tidak valid.");
        return null;
      }

      localStorage.setItem("belliniProfile", JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.error("Data profil tersimpan tidak dapat dibaca.", error);
      return null;
    }
  }

  function getSavedPhoto() {
    const savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY);
    if (
      typeof savedPhoto === "string" &&
      /^data:image\/(?:jpeg|png);base64,/i.test(savedPhoto)
    ) {
      return savedPhoto;
    }

    return null;
  }

  const getInitials = (name) =>
    name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
      .map((w) => w[0].toUpperCase()).join("") || "?";

  function renderProfileCard(name, emailAddress, photo = savedPhoto) {
    profileName.textContent = name || "Nama belum tersedia";
    profileEmail.textContent = emailAddress || "Email belum tersedia";
    initialsEl.textContent = getInitials(name);
    initialsEl.hidden = Boolean(photo);
    avatarImg.hidden = !photo;
    avatarImg.src = photo || "";
  }

  const profile = getProfileData();
  const initialProfile = {
    fullName: typeof profile?.nama === "string" ? profile.nama.trim() : "",
    email: typeof profile?.email === "string" ? profile.email.trim() : "",
    phone: typeof profile?.telepon === "string" ? profile.telepon.trim() : "",
    birthdate: birthdate.value,
  };

  fullName.value = initialProfile.fullName;
  email.value = initialProfile.email;
  phone.value = initialProfile.phone;

  // Data awal, dipakai untuk tombol "Batal"
  let saved = { ...initialProfile };
  let savedPhoto = getSavedPhoto();
  let pendingPhoto = null;
  renderProfileCard(initialProfile.fullName, initialProfile.email);

  function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("is-error", isError);
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function setError(input, message) {
    const field = input.closest(".field");
    const slot  = field.querySelector(".error");
    field.classList.toggle("has-error", Boolean(message));
    slot.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  /* ---------- Validasi ---------- */
  const rules = {
    fullName: () => (fullName.value.trim().length < 3 ? "Nama lengkap minimal 3 karakter." : ""),
    email:    () => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Format email belum benar."),
    phone:    () => (/^(\+62|62|0)[\s-]?8[\d\s-]{7,13}$/.test(phone.value.trim()) ? "" : "Gunakan nomor Indonesia, contoh +62 812-3456-7890."),
    birthdate: () => "",
    newPassword: () => {
      if (!newPass.value) return "";
      return newPass.value.length < 8 ? "Kata sandi minimal 8 karakter." : "";
    },
    confirmPassword: () => {
      if (!newPass.value && !confirmPass.value) return "";
      return newPass.value !== confirmPass.value ? "Konfirmasi kata sandi tidak sama." : "";
    },
  };

  const inputs = { fullName, email, phone, birthdate, newPassword: newPass, confirmPassword: confirmPass };

  function validateField(key) {
    const message = rules[key]();
    setError(inputs[key], message);
    return !message;
  }

  Object.keys(inputs).forEach((key) => {
    inputs[key].addEventListener("blur", () => validateField(key));
    inputs[key].addEventListener("input", () => {
      if (inputs[key].closest(".field").classList.contains("has-error")) validateField(key);
    });
  });

  /* ---------- Pratinjau nama & inisial secara langsung ---------- */
  fullName.addEventListener("input", () => {
    profileName.textContent = fullName.value.trim() || "Nama Lengkap";
    if (avatarImg.hidden) initialsEl.textContent = getInitials(fullName.value);
  });
  email.addEventListener("input", () => {
    profileEmail.textContent = email.value.trim() || "email@contoh.com";
  });

  /* ---------- Tampilkan / sembunyikan kata sandi ---------- */
  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      const show = target.type === "password";
      target.type = show ? "text" : "password";
      btn.classList.toggle("is-visible", show);
      btn.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
    });
  });

  /* ---------- Ubah foto profil ---------- */
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (!file) return;

    const validType = ["image/jpeg", "image/png"].includes(file.type);
    const validSize = file.size <= 2 * 1024 * 1024;

    if (!validType || !validSize) {
      photoHint.textContent = !validType
        ? "Format harus JPG atau PNG."
        : "Ukuran file melebihi 2 MB.";
      photoHint.classList.add("is-error");
      photoInput.value = "";
      return;
    }

    photoHint.textContent = "Format JPG atau PNG, maks. 2 MB";
    photoHint.classList.remove("is-error");

    const reader = new FileReader();
    reader.onload = (e) => {
      pendingPhoto = e.target.result;
      renderProfileCard(fullName.value, email.value, pendingPhoto);
    };
    reader.readAsDataURL(file);
  });

  /* ---------- Simpan ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const results = Object.keys(inputs).map(validateField);
    if (results.includes(false)) {
      const firstInvalid = form.querySelector(".has-error input");
      if (firstInvalid) firstInvalid.focus();
      showToast("Periksa kembali data yang belum sesuai.", true);
      return;
    }

    saved = {
      fullName:  fullName.value.trim(),
      email:     email.value.trim(),
      phone:     phone.value.trim(),
      birthdate: birthdate.value.trim(),
    };

    const currentProfile = getProfileData() || {};
    if (pendingPhoto !== null) {
      try {
        localStorage.setItem(PHOTO_STORAGE_KEY, pendingPhoto);
        savedPhoto = pendingPhoto;
        pendingPhoto = null;
      } catch (error) {
        console.error("Foto profil tidak dapat disimpan.", error);
        showToast("Foto profil gagal disimpan.", true);
        return;
      }
    }

    const updatedProfile = {
      ...currentProfile,
      nama: saved.fullName,
      email: saved.email,
      telepon: saved.phone,
    };
    sessionStorage.setItem("registerStep1", JSON.stringify(updatedProfile));
    localStorage.setItem("belliniProfile", JSON.stringify(updatedProfile));
    renderProfileCard(saved.fullName, saved.email, savedPhoto);

    newPass.value = "";
    confirmPass.value = "";
    showToast("Perubahan berhasil disimpan.");
  });

  /* ---------- Batal ---------- */
  document.getElementById("cancelBtn").addEventListener("click", () => {
    fullName.value  = saved.fullName;
    email.value     = saved.email;
    phone.value     = saved.phone;
    birthdate.value = saved.birthdate;
    newPass.value = "";
    confirmPass.value = "";

    Object.values(inputs).forEach((input) => setError(input, ""));
    pendingPhoto = null;
    renderProfileCard(saved.fullName, saved.email, savedPhoto);

    showToast("Perubahan dibatalkan.");
  });

  /* ---------- Pencarian di header ---------- */
  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("searchInput").value.trim();
    if (q) showToast(`Mencari "${q}"...`);
  });
});