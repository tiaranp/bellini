// ===== Elemen =====
const sizeOptions = document.querySelector('.size-options');
const sizeLabel   = document.getElementById('sizeLabel');
const addBtn      = document.getElementById('addBtn');
const cartCount   = document.getElementById('cartCount');
const toast       = document.getElementById('toast');
const productTitle = document.getElementById('productTitle');

const PRODUCT_STORAGE_KEY = 'selectedClothingProduct';
const PRODUCT_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const initiallySelectedSize = document.querySelector('.size-btn.selected');
let selectedSize = initiallySelectedSize ? initiallySelectedSize.dataset.size : 'S';
let productName = productTitle.textContent;
let cartTotal = Number(cartCount.textContent) || 0;
let toastTimer;

function getSelectedProduct() {
  const productId = new URLSearchParams(window.location.search).get('id');
  const storedProduct = sessionStorage.getItem(PRODUCT_STORAGE_KEY);

  if (!productId || !storedProduct) {
    return null;
  }

  try {
    const product = JSON.parse(storedProduct);

    if (
      product &&
      product.id === productId &&
      product.cat === 'pakaian' &&
      typeof product.name === 'string' &&
      typeof product.label === 'string' &&
      typeof product.size === 'string' &&
      typeof product.desc === 'string' &&
      typeof product.price === 'number' &&
      typeof product.image === 'string'
    ) {
      return product;
    }
  } catch (error) {
    console.error('Data produk pakaian yang dipilih tidak dapat dibaca.', error);
  }

  return null;
}

function renderProduct(product) {
  const image = document.getElementById('productImage');
  const sizes = product.size.split(/[–-]/).map((size) => size.trim());
  const firstSizeIndex = PRODUCT_SIZES.indexOf(sizes[0]);
  const lastSizeIndex = PRODUCT_SIZES.indexOf(sizes[1]);

  productName = product.name;
  document.title = `${product.name} — Bellini Atelier & Boutique`;
  document.getElementById('pageDescription').content = product.desc;
  image.src = product.image;
  image.alt = product.name;
  document.getElementById('collectionName').textContent = `${product.label} • Edisi Cherry Cola`;
  document.getElementById('productTitle').textContent = product.name;
  document.getElementById('price').textContent = `Rp ${product.price.toLocaleString('id-ID')}`;
  document.getElementById('productDescription').textContent = product.desc;
  document.querySelector('.breadcrumb .current').textContent = product.name;

  const isDefaultProduct = product.id === 'p2';
  document.getElementById('sku').hidden = !isDefaultProduct;
  document.getElementById('productDetails').hidden = !isDefaultProduct;

  if (firstSizeIndex === -1 || lastSizeIndex < firstSizeIndex) {
    return;
  }

  const availableSizes = PRODUCT_SIZES.slice(firstSizeIndex, lastSizeIndex + 1);
  selectedSize = availableSizes.includes('S') ? 'S' : availableSizes[0];
  sizeOptions.innerHTML = availableSizes
    .map((size) => `
      <button class="size-btn${size === selectedSize ? ' selected' : ''}" type="button" role="radio" aria-checked="${size === selectedSize}" data-size="${size}">${size}</button>
    `)
    .join('');
  sizeLabel.textContent = selectedSize;
}

const selectedProduct = getSelectedProduct();
if (selectedProduct) {
  renderProduct(selectedProduct);
}

// ===== Pilih ukuran =====
sizeOptions.addEventListener('click', (event) => {
  const btn = event.target.closest('.size-btn');
  if (!btn) {
    return;
  }

  sizeOptions.querySelectorAll('.size-btn').forEach((sizeButton) => {
    sizeButton.classList.remove('selected');
    sizeButton.setAttribute('aria-checked', 'false');
  });
  btn.classList.add('selected');
  btn.setAttribute('aria-checked', 'true');

  selectedSize = btn.dataset.size;
  sizeLabel.textContent = selectedSize;
});

// ===== Tambah ke tas =====
function animateAddButton(button) {
  button.classList.remove('bag-add-animation');
  void button.offsetWidth;
  button.classList.add('bag-add-animation');
}

addBtn.addEventListener('click', () => {
  if (!window.BelliniAuth.requireAuthentication()) {
    return;
  }

  const product = selectedProduct || {
    id: 'p2',
    label: 'Blus',
    name: productName,
    price: Number(document.getElementById('price').textContent.replace(/\D/g, '')),
    image: document.getElementById('productImage').getAttribute('src'),
  };
  window.BelliniCart.add({
    id: product.id,
    category: 'Pakaian',
    name: product.name,
    price: product.price,
    image: product.image,
  }, `${product.label} • Ukuran: ${selectedSize}`);
  cartTotal = window.BelliniCart.getCount();
  cartCount.textContent = cartTotal;
  animateAddButton(addBtn);

  // animasi badge
  cartCount.classList.remove('bump');
  void cartCount.offsetWidth; // restart animasi
  cartCount.classList.add('bump');

  showToast(`${productName} (ukuran ${selectedSize}) ditambahkan ke tas`);
});

// ===== Toast =====
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}