(() => {
  "use strict";

  const sizeList  = document.getElementById("sizeList");
  const sizeValue = document.getElementById("sizeValue");
  const addBtn    = document.getElementById("addToBag");
  const bagCount  = document.getElementById("bagCount");
  const bagBtn    = document.querySelector(".bag-btn");
  const toast     = document.getElementById("toast");

  const productTitle = document.getElementById("productTitle");
  const productStorageKey = "selectedHeelsProduct";
  let selectedSize = sizeValue.textContent.trim();
  let productName = productTitle.textContent;
  let toastTimer;

  function getSelectedProduct() {
    const productId = new URLSearchParams(window.location.search).get("id");
    const storedProduct = sessionStorage.getItem(productStorageKey);

    if (!productId || !storedProduct) {
      return null;
    }

    try {
      const product = JSON.parse(storedProduct);

      if (
        product &&
        product.id === productId &&
        product.cat === "heels" &&
        typeof product.label === "string" &&
        typeof product.size === "string" &&
        /^\d{2}[–-]\d{2}$/.test(product.size) &&
        typeof product.name === "string" &&
        typeof product.desc === "string" &&
        typeof product.price === "number" &&
        typeof product.image === "string"
      ) {
        return product;
      }
    } catch (error) {
      console.error("Data heels yang dipilih tidak dapat dibaca.", error);
    }

    return null;
  }

  function renderProduct(product) {
    const [firstSize, lastSize] = product.size.split(/[–-]/).map(Number);
    const sizes = Array.from(
      { length: lastSize - firstSize + 1 },
      (_, index) => String(firstSize + index)
    );

    productName = product.name;
    productTitle.textContent = product.name;
    document.title = `${product.name} – Bellini Atelier & Boutique`;
    document.getElementById("pageDescription").content = product.desc;
    document.getElementById("currentProduct").textContent = product.name;
    document.getElementById("productImage").src = product.image;
    document.getElementById("productImage").alt = product.name;
    document.getElementById("productCategory").textContent = `Heels • ${product.label} • Edisi Cherry Cola`;
    document.getElementById("productPrice").textContent = `Rp ${product.price.toLocaleString("id-ID")}`;
    document.getElementById("productDescription").textContent = product.desc;
    document.getElementById("productSku").hidden = true;
    document.getElementById("productSpecs").hidden = true;

    selectedSize = sizes.includes("38") ? "38" : sizes[0];
    sizeList.innerHTML = sizes.map((size) => `
      <button type="button" class="size" role="radio" aria-checked="false" data-size="${size}">${size}</button>
    `).join("");
    sizeValue.textContent = selectedSize;
  }

  /* Pilih ukuran */
  function selectSize(btn) {
    sizeList.querySelectorAll(".size").forEach((s) => {
      const active = s === btn;
      s.classList.toggle("is-selected", active);
      s.setAttribute("aria-checked", String(active));
      s.tabIndex = active ? 0 : -1;
    });
    selectedSize = btn.dataset.size;
    sizeValue.textContent = selectedSize;
  }

  sizeList.addEventListener("click", (e) => {
    const btn = e.target.closest(".size");
    if (btn) selectSize(btn);
  });

  /* Navigasi panah keyboard untuk radiogroup */
  sizeList.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const sizes = Array.from(sizeList.querySelectorAll(".size"));
    if (sizes.length === 0) return;
    const i = sizes.findIndex((s) => s.dataset.size === selectedSize);
    const next = sizes[(i + (e.key === "ArrowRight" ? 1 : -1) + sizes.length) % sizes.length];
    selectSize(next);
    next.focus();
  });

  /* Tambah ke tas */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function animateAddButton(button) {
    button.classList.remove("bag-add-animation");
    void button.offsetWidth;
    button.classList.add("bag-add-animation");
  }

  const selectedProduct = getSelectedProduct();
  if (selectedProduct) {
    renderProduct(selectedProduct);
  }

  addBtn.addEventListener("click", () => {
    if (!window.BelliniAuth.requireAuthentication()) {
      return;
    }

    const product = selectedProduct || {
      id: "heels-amarena",
      label: "Slingback",
      name: productName,
      price: Number(document.getElementById("productPrice").textContent.replace(/\D/g, "")),
      image: document.getElementById("productImage").getAttribute("src"),
    };
    window.BelliniCart.add({
      id: product.id,
      category: "Heels",
      name: product.name,
      price: product.price,
      image: product.image,
    }, `${product.label} • Ukuran EU: ${selectedSize}`);
    bagCount.textContent = String(window.BelliniCart.getCount());
    animateAddButton(addBtn);
    bagBtn.classList.remove("is-bump");
    void bagBtn.offsetWidth; // restart animasi
    bagBtn.classList.add("is-bump");
    showToast(`${productName} (EU ${selectedSize}) masuk ke tas`);
  });

  const sizes = Array.from(sizeList.querySelectorAll(".size"));
  selectSize(sizes.find((s) => s.dataset.size === selectedSize) || sizes[0]);
})();