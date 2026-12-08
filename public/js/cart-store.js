(() => {
  "use strict";

  const STORAGE_KEY = "belliniCart";

  function isCartItem(item) {
    return (
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.category === "string" &&
      typeof item.name === "string" &&
      typeof item.variant === "string" &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      Number.isInteger(item.qty) &&
      item.qty > 0 &&
      typeof item.image === "string" &&
      item.image.startsWith("images/")
    );
  }

  function readItems() {
    const storedItems = localStorage.getItem(STORAGE_KEY);
    if (storedItems === null) {
      return [];
    }

    let items;
    try {
      items = JSON.parse(storedItems);
    } catch (error) {
      console.error("Data tas belanja tersimpan tidak dapat dibaca.", error);
      return [];
    }

    if (!Array.isArray(items) || !items.every(isCartItem)) {
      console.error("Data tas belanja tersimpan memiliki format yang tidak valid.");
      return [];
    }

    return items;
  }

  function updateBadges(items) {
    const count = items.reduce((total, item) => total + item.qty, 0);
    document.querySelectorAll("#cartCount, #bagCount, #cart-badge").forEach((badge) => {
      badge.textContent = String(count);
    });
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadges(items);
  }

  function assertIndex(items, index) {
    if (!Number.isInteger(index) || index < 0 || index >= items.length) {
      throw new RangeError("Produk keranjang yang dipilih tidak ditemukan.");
    }
  }

  function add(product, variant) {
    if (
      !product ||
      (typeof product.id !== "string" && !Number.isFinite(product.id)) ||
      typeof product.category !== "string" ||
      typeof product.name !== "string" ||
      typeof variant !== "string" ||
      !Number.isFinite(product.price) ||
      product.price <= 0 ||
      typeof product.image !== "string" ||
      !product.image.startsWith("images/")
    ) {
      throw new TypeError("Data produk untuk tas belanja tidak valid.");
    }

    const items = readItems();
    const id = String(product.id);
    const existingItem = items.find((item) => item.id === id && item.variant === variant);

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      items.push({
        id,
        category: product.category,
        name: product.name,
        variant,
        price: product.price,
        qty: 1,
        image: product.image,
      });
    }

    saveItems(items);
  }

  function updateQuantity(index, quantity) {
    const items = readItems();
    assertIndex(items, index);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError("Jumlah produk harus minimal satu.");
    }

    items[index].qty = quantity;
    saveItems(items);
  }

  function remove(index) {
    const items = readItems();
    assertIndex(items, index);
    items.splice(index, 1);
    saveItems(items);
  }

  const api = {
    add,
    getItems: readItems,
    getCount() {
      return readItems().reduce((total, item) => total + item.qty, 0);
    },
    updateQuantity,
    remove,
  };

  window.BelliniCart = api;
  updateBadges(readItems());
})();
