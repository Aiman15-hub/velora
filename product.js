
/* ==================================
   VÉLORA — PRODUCT PAGE
   ================================== */

const products = {
  "the-noir-dress": {
    name: "The Noir Dress",
    category: "DRESSES",
    price: 8490,
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85",
    description: "A timeless expression of understated elegance. The Noir Dress explores refined silhouettes and contemporary sophistication."
  },

  "midnight-elegance": {
    name: "Midnight Elegance",
    category: "EVENING WEAR",
    price: 12990,
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85",
    description: "An imagined evening statement defined by graceful lines, sophisticated styling and timeless allure."
  },

  "the-sculpted-blazer": {
    name: "The Sculpted Blazer",
    category: "ESSENTIALS",
    price: 9990,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
    description: "A contemporary wardrobe essential inspired by clean tailoring, confident structure and effortless refinement."
  },

  "golden-hour-gown": {
    name: "Golden Hour Gown",
    category: "DRESSES",
    price: 15990,
    image: "https://images.unsplash.com/photo-1782787231431-0f796f07d1aa?auto=format&fit=crop&fm=jpg&q=85&w=900",
    description: "Inspired by the warmth of golden hour, this imagined statement gown captures the beauty of modern luxury and graceful elegance."
  },

  "the-classic-edit": {
    name: "The Classic Edit",
    category: "ESSENTIALS",
    price: 6990,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    description: "An exploration of everyday sophistication, bringing together versatile styling and timeless contemporary design."
  },

  "after-dark": {
    name: "After Dark",
    category: "EVENING WEAR",
    price: 11990,
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85",
    description: "A bold evening-inspired concept celebrating expressive style, modern silhouettes and understated glamour."
  }
};


// ==================================
// GET PRODUCT FROM URL
// ==================================

const params = new URLSearchParams(window.location.search);
const productId = params.get("product");
const product = products[productId];


// ==================================
// RECENTLY VIEWED PRODUCTS
// ==================================

const RECENTLY_VIEWED_KEY = "veloraRecentlyViewed";

function loadRecentlyViewed() {
  try {
    const savedProducts = JSON.parse(
      localStorage.getItem(RECENTLY_VIEWED_KEY)
    );

    return Array.isArray(savedProducts) ? savedProducts : [];
  } catch {
    return [];
  }
}

function saveRecentlyViewed() {
  if (!product) return;

  let recentlyViewed = loadRecentlyViewed();

  recentlyViewed = recentlyViewed.filter(
    item => item.id !== productId
  );

  recentlyViewed.unshift({
    id: productId,
    name: product.name,
    category: product.category,
    price: product.price,
    image: product.image
  });

  recentlyViewed = recentlyViewed.slice(0, 4);

  localStorage.setItem(
    RECENTLY_VIEWED_KEY,
    JSON.stringify(recentlyViewed)
  );
}

if (product) {
  saveRecentlyViewed();
}


// ==================================
// DISPLAY PRODUCT DETAILS
// ==================================

if (product) {
  document.title = `${product.name} | VÉLORA`;

  document.getElementById("detailName").textContent = product.name;
  document.getElementById("detailCategory").textContent = product.category;

  document.getElementById("detailPrice").textContent =
    "₹" + product.price.toLocaleString("en-IN");

  document.getElementById("detailDescription").textContent =
    product.description;

  const productImage = document.getElementById("detailImage");

  productImage.src = product.image;
  productImage.alt = product.name;

} else {
  document.getElementById("detailName").textContent = "Product Not Found";

  document.getElementById("detailDescription").textContent =
    "Please return to the VÉLORA collection and select a product.";

  const addButton = document.getElementById("detailAddButton");

  if (addButton) {
    addButton.disabled = true;
  }
}


// ==================================
// YOU MAY ALSO LIKE
// ==================================

function renderRelatedProducts() {
  const relatedGrid = document.getElementById("relatedProductsGrid");
  const relatedSection = document.getElementById("relatedProductsSection");

  if (!relatedGrid || !relatedSection || !product) {
    if (relatedSection) {
      relatedSection.hidden = true;
    }
    return;
  }

  // Exclude the product currently being viewed
  const otherProducts = Object.entries(products).filter(
    ([id]) => id !== productId
  );

  // Prefer products from the same category
  const sameCategory = otherProducts.filter(
    ([id, item]) => item.category === product.category
  );

  const differentCategory = otherProducts.filter(
    ([id, item]) => item.category !== product.category
  );

  const recommendations = [
    ...sameCategory,
    ...differentCategory
  ].slice(0, 3);

  relatedGrid.innerHTML = "";

  recommendations.forEach(([id, item]) => {
    const card = document.createElement("article");

    card.className = "product-card";

    card.innerHTML = `
      <div class="product-image">
        <img
          src="${item.image}"
          alt="${item.name}"
          loading="lazy"
        >
      </div>

      <div class="product-info">
        <p class="product-category">${item.category}</p>

        <h3>${item.name}</h3>

        <p class="product-price">
          ₹${item.price.toLocaleString("en-IN")}
        </p>

        <a
          href="product.html?product=${id}"
          class="details-button"
        >
          VIEW DETAILS
        </a>
      </div>
    `;

    relatedGrid.appendChild(card);
  });
}

renderRelatedProducts();


// ==================================
// SIZE SELECTION
// ==================================

let selectedSize = "";

const sizeButtons = document.querySelectorAll(".size-btn");
const sizeMessage = document.getElementById("sizeMessage");

sizeButtons.forEach(button => {
  button.addEventListener("click", () => {

    sizeButtons.forEach(btn => {
      btn.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedSize = button.dataset.size;

    if (sizeMessage) {
      sizeMessage.textContent = "Selected size: " + selectedSize;
    }

  });
});


// ==================================
// ADD TO DEMO BAG
// ==================================

const detailAddButton = document.getElementById("detailAddButton");

if (detailAddButton) {
  detailAddButton.addEventListener("click", () => {

    if (!product) return;

    if (!selectedSize) {
      if (sizeMessage) {
        sizeMessage.textContent =
          "Please select a size before adding to bag.";
      }
      return;
    }

    let bag = [];

    try {
      bag = JSON.parse(
        localStorage.getItem("veloraShoppingBag")
      ) || [];
    } catch {
      bag = [];
    }

    const existingItem = bag.find(item =>
      item.name === product.name &&
      item.size === selectedSize
    );

    if (existingItem) {
      existingItem.quantity++;
    } else {
      bag.push({
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize,
        quantity: 1
      });
    }

    localStorage.setItem(
      "veloraShoppingBag",
      JSON.stringify(bag)
    );

    detailAddButton.textContent = "ADDED ✓";
    detailAddButton.classList.add("added");

    if (sizeMessage) {
      sizeMessage.textContent =
        "Added successfully · Demonstration only";
    }

  });
}
