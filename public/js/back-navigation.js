(() => {
  "use strict";

  const existingNavigation = document.querySelector(
    ".back-link, .topbar__back, .home-link, [data-back-navigation], #btnBack"
  );
  if (existingNavigation) {
    return;
  }

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "css/back-navigation.css";
  document.head.append(stylesheet);

  const fallbackByPage = {
    "d.heels.html": "koleksi.html",
    "d.pakaian.html": "koleksi.html",
    "d.tas.html": "koleksi.html",
  };
  const pageName = window.location.pathname.split("/").pop() || "index.html";
  const fallbackHref = fallbackByPage[pageName] || "index.html";
  const link = document.createElement("a");

  link.className = "bellini-back-navigation";
  link.href = fallbackHref;
  link.setAttribute("aria-label", "Kembali ke halaman sebelumnya");
  link.innerHTML = `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <path d="M19 12H5M12 19l-7-7 7-7"/>
    </svg>
    <span>Kembali</span>
  `;

  link.addEventListener("click", (event) => {
    if (window.history.length <= 1) {
      return;
    }

    event.preventDefault();
    window.history.back();
  });

  document.body.append(link);
})();
