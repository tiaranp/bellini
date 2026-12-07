// ===== ELEMEN =====
const navbar = document.querySelector(".navbar");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("section[id]");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalClose = document.getElementById("modalClose");
const btnDaftar = document.getElementById("btnDaftar");
const btnMasuk = document.getElementById("btnMasuk");
const authForm = document.getElementById("authForm");
const fieldNama = document.getElementById("fieldNama");
const submitBtn = document.getElementById("submitBtn");
const formMsg = document.getElementById("formMsg");

let mode = "daftar"; // "daftar" | "masuk"

// ===== NAVBAR: efek saat scroll =====
function handleScroll() {
  navbar.classList.toggle("scrolled", window.scrollY > 40);

  // Tandai link aktif sesuai section yang sedang terlihat
  const pos = window.scrollY + window.innerHeight / 3;
  sections.forEach((sec) => {
    if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${sec.id}`);
      });
    }
  });
}

window.addEventListener("scroll", handleScroll);
handleScroll();

// Klik menu -> langsung tandai aktif
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});
