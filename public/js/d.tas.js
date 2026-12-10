document.addEventListener("DOMContentLoaded", () => {
  const swatches  = document.querySelectorAll(".swatch");
  const colorName = document.getElementById("colorName");
  const addBtn    = document.getElementById("addBtn");
  const cartCount = document.getElementById("cartCount");
  const toast     = document.getElementById("toast");
  const productTitle = document.getElementById("productTitle");
  const productStorageKey = "selectedBagProduct";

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
        product.cat === "tas" &&
        typeof product.name === "string" &&
        typeof product.label === "string" &&
        typeof product.desc === "string" &&
        typeof product.price === "number" &&
        typeof product.image === "string"
      ) {
        return product;
      }
    } catch (error) {
      console.error("Data tas yang dipilih tidak dapat dibaca.", error);
    }

    return null;
  }

  function renderProduct(product) {
    const image = document.getElementById("productImage");
    const title = document.getElementById("productTitle");

    productName = product.name;
    title.textContent = product.name;
    document.title = `${product.name} — Bellini Atelier & Boutique`;
    document.getElementById("pageDescription").content = product.desc;
    document.getElementById("productImage").src = product.image;
    image.alt = product.name;
    document.getElementById("productCategory").textContent = `Tas • ${product.label}`;
    document.getElementById("price").textContent = `Rp ${product.price.toLocaleString("id-ID")}`;
    document.getElementById("price").dataset.value = product.price;
    document.getElementById("productDescription").textContent = product.desc;
    document.getElementById("currentProduct").textContent = product.name;
    document.getElementById("productSku").hidden = true;
    document.getElementById("productSpecs").hidden = true;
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

  /* --- Pilih warna --- */
  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      swatches.forEach((s) => {
        s.classList.remove("is-selected");
        s.setAttribute("aria-checked", "false");
      });
      swatch.classList.add("is-selected");
      swatch.setAttribute("aria-checked", "true");
      colorName.textContent = swatch.dataset.name;
    });
  });

  /* --- Tambah ke tas --- */
  addBtn.addEventListener("click", () => {
    if (!window.BelliniAuth.requireAuthentication()) {
      return;
    }

    const product = selectedProduct || {
      id: "bag-merlot",
      label: "Tas Bahu",
      name: productName,
      price: Number(document.getElementById("price").dataset.value),
      image: document.getElementById("productImage").getAttribute("src"),
    };
    window.BelliniCart.add({
      id: product.id,
      category: "Tas",
      name: product.name,
      price: product.price,
      image: product.image,
    }, `${product.label} • Warna: ${colorName.textContent}`);
    cartCount.textContent = window.BelliniCart.getCount();
    animateAddButton(addBtn);

    cartCount.classList.remove("bump");
    void cartCount.offsetWidth;          // restart animasi
    cartCount.classList.add("bump");

    showToast(`${productName} (${colorName.textContent}) ditambahkan ke tas`);
  });

  /* --- Notifikasi --- */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }
});