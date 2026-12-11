/* ==================================
   VÉLORA — E-COMMERCE INTERACTIONS
   ================================== */


// MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");
    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}


// PRODUCT SEARCH AND FILTERS

const searchInput = document.getElementById("productSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const emptyResults = document.getElementById("emptyResults");

let activeCategory = "all";

function filterProducts() {
  if (!searchInput || !emptyResults) return;

  const searchText = searchInput.value.toLowerCase().trim();
  let visibleProducts = 0;

  productCards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const category = card.dataset.category;

    const matchesSearch = name.includes(searchText);
    const matchesCategory =
      activeCategory === "all" || category === activeCategory;

    const shouldShow = matchesSearch && matchesCategory;

    card.hidden = !shouldShow;

    if (shouldShow) visibleProducts++;
  });

  emptyResults.hidden = visibleProducts !== 0;
}

if (searchInput) {
  searchInput.addEventListener("input", filterProducts);
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    activeCategory = button.dataset.filter;
    filterProducts();
  });
});


// SHOPPING BAG STORAGE

const STORAGE_KEY = "veloraShoppingBag";

function loadBag() {
  try {
    const savedBag = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedBag) ? savedBag : [];
  } catch {
    return [];
  }
}

let shoppingBag = loadBag();

function saveBag() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shoppingBag));
}


// BAG ELEMENTS

const bagDrawer = document.getElementById("bagDrawer");
const bagOverlay = document.getElementById("bagOverlay");
const openBagButton = document.getElementById("openBag");
const closeBagButton = document.getElementById("closeBag");
const bagItemsContainer = document.getElementById("bagItems");
const bagCount = document.getElementById("bagCount");
const bagTotal = document.getElementById("bagTotal");


// OPEN AND CLOSE BAG

function openBag() {
  if (!bagDrawer || !bagOverlay) return;

  closeWishlist();

  bagDrawer.classList.add("open");
  bagOverlay.classList.add("visible");
  bagDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("bag-open");
}

function closeBag() {
  if (!bagDrawer || !bagOverlay) return;

  bagDrawer.classList.remove("open");
  bagOverlay.classList.remove("visible");
  bagDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("bag-open");
}

if (openBagButton) {
  openBagButton.addEventListener("click", openBag);
}

if (closeBagButton) {
  closeBagButton.addEventListener("click", closeBag);
}

if (bagOverlay) {
  bagOverlay.addEventListener("click", closeBag);
}


// ADD PRODUCTS TO BAG

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");

    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const image = card.querySelector("img").src;

    const existingProduct = shoppingBag.find(
      item => item.name === name && !item.size
    );

    if (existingProduct) {
      existingProduct.quantity++;
    } else {
      shoppingBag.push({
        name,
        price,
        image,
        size: "",
        quantity: 1
      });
    }

    saveBag();
    renderBag();

    button.textContent = "ADDED ✓";
    button.classList.add("added");
  });
});


// DISPLAY SHOPPING BAG

function renderBag() {
  if (!bagItemsContainer || !bagCount || !bagTotal) return;

  bagItemsContainer.innerHTML = "";

  if (shoppingBag.length === 0) {
    bagItemsContainer.innerHTML =
      '<p class="empty-bag">Your bag is currently empty.</p>';
  }

  let total = 0;
  let itemCount = 0;

  shoppingBag.forEach((item, index) => {
    total += item.price * item.quantity;
    itemCount += item.quantity;

    const product = document.createElement("div");
    product.className = "bag-item";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const details = document.createElement("div");
    details.className = "bag-item-details";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const sizeText = item.size
      ? " · Size " + item.size
      : "";

    const price = document.createElement("p");
    price.textContent =
      "₹" + (item.price * item.quantity).toLocaleString("en-IN") +
      " · Qty " + item.quantity + sizeText;

    // QUANTITY CONTROLS

    const quantityControls = document.createElement("div");
    quantityControls.className = "quantity-controls";

    const decreaseButton = document.createElement("button");
    decreaseButton.textContent = "−";
    decreaseButton.className = "quantity-btn";
    decreaseButton.setAttribute("aria-label", "Decrease quantity");

    decreaseButton.addEventListener("click", () => {
      item.quantity--;

      if (item.quantity <= 0) {
        shoppingBag.splice(index, 1);
      }

      saveBag();
      renderBag();
    });

    const quantityNumber = document.createElement("span");
    quantityNumber.textContent = item.quantity;
    quantityNumber.className = "quantity-number";

    const increaseButton = document.createElement("button");
    increaseButton.textContent = "+";
    increaseButton.className = "quantity-btn";
    increaseButton.setAttribute("aria-label", "Increase quantity");

    increaseButton.addEventListener("click", () => {
      item.quantity++;
      saveBag();
      renderBag();
    });

    quantityControls.append(
      decreaseButton,
      quantityNumber,
      increaseButton
    );

    // REMOVE ITEM

    const remove = document.createElement("button");
    remove.textContent = "REMOVE";
    remove.className = "remove-item";

    remove.addEventListener("click", () => {
      shoppingBag.splice(index, 1);
      saveBag();
      renderBag();
    });

    details.append(title, price, quantityControls);
    product.append(image, details, remove);
    bagItemsContainer.appendChild(product);
  });

  bagCount.textContent = itemCount;
  bagTotal.textContent = "₹" + total.toLocaleString("en-IN");
}


// ==================================
// WISHLIST STORAGE
// ==================================

const WISHLIST_KEY = "veloraWishlist";

function loadWishlist() {
  try {
    const savedWishlist = JSON.parse(
      localStorage.getItem(WISHLIST_KEY)
    );

    return Array.isArray(savedWishlist) ? savedWishlist : [];
  } catch {
    return [];
  }
}

let wishlist = loadWishlist();

function saveWishlist() {
  localStorage.setItem(
    WISHLIST_KEY,
    JSON.stringify(wishlist)
  );
}


// WISHLIST ELEMENTS

const wishlistDrawer = document.getElementById("wishlistDrawer");
const wishlistOverlay = document.getElementById("wishlistOverlay");
const openWishlistButton = document.getElementById("openWishlist");
const closeWishlistButton = document.getElementById("closeWishlist");
const wishlistItemsContainer = document.getElementById("wishlistItems");
const wishlistCount = document.getElementById("wishlistCount");


// OPEN AND CLOSE WISHLIST

function openWishlist() {
  if (!wishlistDrawer || !wishlistOverlay) return;

  closeBag();

  wishlistDrawer.classList.add("open");
  wishlistOverlay.classList.add("visible");
  wishlistDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("wishlist-open");
}

function closeWishlist() {
  if (!wishlistDrawer || !wishlistOverlay) return;

  wishlistDrawer.classList.remove("open");
  wishlistOverlay.classList.remove("visible");
  wishlistDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("wishlist-open");
}

if (openWishlistButton) {
  openWishlistButton.addEventListener("click", openWishlist);
}

if (closeWishlistButton) {
  closeWishlistButton.addEventListener("click", closeWishlist);
}

if (wishlistOverlay) {
  wishlistOverlay.addEventListener("click", closeWishlist);
}


// ADD AND REMOVE WISHLIST ITEMS

document.querySelectorAll(".wishlist-button").forEach(button => {
  button.addEventListener("click", () => {

    const card = button.closest(".product-card");
    const name = card.dataset.name;

    const existingIndex = wishlist.findIndex(
      item => item.name === name
    );

    if (existingIndex !== -1) {

      wishlist.splice(existingIndex, 1);

      button.textContent = "♡";
      button.classList.remove("wishlisted");
      button.setAttribute("aria-pressed", "false");

    } else {

      wishlist.push({
        name: name,
        price: Number(card.dataset.price),
        image: card.querySelector("img").src
      });

      button.textContent = "♥";
      button.classList.add("wishlisted");
      button.setAttribute("aria-pressed", "true");
    }

    saveWishlist();
    renderWishlist();
  });
});


// DISPLAY WISHLIST WITH VIEW DETAILS LINKS

function renderWishlist() {
  if (!wishlistItemsContainer || !wishlistCount) return;

  wishlistItemsContainer.innerHTML = "";
  wishlistCount.textContent = wishlist.length;

  if (wishlist.length === 0) {
    wishlistItemsContainer.innerHTML =
      '<p class="empty-wishlist">Your wishlist is currently empty.</p>';
    return;
  }

  wishlist.forEach((item, index) => {
    const product = document.createElement("div");
    product.className = "wishlist-item";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const details = document.createElement("div");
    details.className = "wishlist-item-details";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("p");
    price.textContent =
      "₹" + item.price.toLocaleString("en-IN");

    // VIEW DETAILS LINK

    const viewDetails = document.createElement("a");
    viewDetails.textContent = "VIEW DETAILS";
    viewDetails.className = "wishlist-view-button";

    const productSlug = {
      "The Noir Dress": "the-noir-dress",
      "Midnight Elegance": "midnight-elegance",
      "The Sculpted Blazer": "the-sculpted-blazer",
      "Golden Hour Gown": "golden-hour-gown",
      "The Classic Edit": "the-classic-edit",
      "After Dark": "after-dark"
    }[item.name];

    viewDetails.href = productSlug
      ? "product.html?product=" + productSlug
      : "#";

    // REMOVE FROM WISHLIST

    const remove = document.createElement("button");
    remove.textContent = "REMOVE";
    remove.className = "remove-wishlist-item";

    remove.addEventListener("click", () => {
      wishlist.splice(index, 1);

      saveWishlist();
      renderWishlist();
      updateWishlistHearts();
    });

    details.append(title, price, viewDetails, remove);
    product.append(image, details);

    wishlistItemsContainer.appendChild(product);
  });
}


// KEEP HEARTS IN SYNC AFTER REFRESH

function updateWishlistHearts() {
  document.querySelectorAll(".wishlist-button").forEach(button => {

    const card = button.closest(".product-card");
    const name = card.dataset.name;

    const isSaved = wishlist.some(
      item => item.name === name
    );

    button.textContent = isSaved ? "♥" : "♡";

    button.classList.toggle("wishlisted", isSaved);

    button.setAttribute(
      "aria-pressed",
      isSaved ? "true" : "false"
    );
  });
}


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

function renderRecentlyViewed() {
  const recentlyViewedSection = document.getElementById(
    "recentlyViewedSection"
  );

  const recentlyViewedGrid = document.getElementById(
    "recentlyViewedGrid"
  );

  if (!recentlyViewedSection || !recentlyViewedGrid) return;

  const recentlyViewed = loadRecentlyViewed();

  recentlyViewedGrid.innerHTML = "";

  if (recentlyViewed.length === 0) {
    recentlyViewedSection.hidden = true;
    return;
  }

  recentlyViewedSection.hidden = false;

  recentlyViewed.forEach(item => {
    const card = document.createElement("article");
    card.className = "product-card recently-viewed-card";

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "product-image";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    image.loading = "lazy";

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = item.category || "";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent =
      "₹" + Number(item.price).toLocaleString("en-IN");

    const viewDetails = document.createElement("a");
    viewDetails.className = "details-button";
    viewDetails.textContent = "VIEW DETAILS";
    viewDetails.href =
      "product.html?product=" + encodeURIComponent(item.id);

    imageWrapper.appendChild(image);

    info.append(
      category,
      name,
      price,
      viewDetails
    );

    card.append(imageWrapper, info);
    recentlyViewedGrid.appendChild(card);
  });
}


// DEMO CHECKOUT

const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {
  checkoutButton.addEventListener("click", () => {

    if (shoppingBag.length === 0) {
      alert("Your shopping bag is empty. Explore our collection first.");
      return;
    }

    alert(
      "Welcome to VÉLORA.\n\n" +
      "Your demo order total is " + bagTotal.textContent +
      ".\n\nThis is a portfolio demonstration. No real order or payment has been placed."
    );
  });
}


// INITIAL DISPLAY

renderBag();
renderWishlist();
updateWishlistHearts();
renderRecentlyViewed();

// ==================================
// VÉLORA — PRODUCT QUICK PREVIEW
// ==================================

const quickViewDescriptions = {
  "The Noir Dress":
    "An expression of timeless sophistication. A statement piece designed for unforgettable moments.",

  "Midnight Elegance":
    "Refined evening elegance with a contemporary silhouette and an effortlessly graceful finish.",

  "The Sculpted Blazer":
    "A modern wardrobe essential that brings structure, confidence and understated luxury.",

  "Golden Hour Gown":
    "An elegant statement gown inspired by the warmth and beauty of golden-hour moments.",

  "The Classic Edit":
    "Everyday refinement meets timeless style in this carefully curated wardrobe essential.",

  "After Dark":
    "A bold evening expression created for moments when elegance deserves the spotlight."
};

// CREATE QUICK VIEW MODAL

const quickViewModal = document.createElement("div");
quickViewModal.className = "quick-view-modal";
quickViewModal.id = "quickViewModal";

quickViewModal.innerHTML = `
  <div class="quick-view-content"
       role="dialog"
       aria-modal="true"
       aria-labelledby="quickViewName">

    <button class="quick-view-close"
            aria-label="Close quick preview">✕</button>

    <div class="quick-view-image">
      <img id="quickViewImage" src="" alt="">
    </div>

    <div class="quick-view-info">
      <p class="eyebrow">VÉLORA COLLECTION</p>
      <h2 id="quickViewName"></h2>
      <p class="quick-view-price" id="quickViewPrice"></p>
      <p class="quick-view-description"
         id="quickViewDescription"></p>

      <a href="#" class="gold-button" id="quickViewDetails">
        VIEW FULL DETAILS
      </a>
    </div>

  </div>
`;

document.body.appendChild(quickViewModal);

const quickViewImage = document.getElementById("quickViewImage");
const quickViewName = document.getElementById("quickViewName");
const quickViewPrice = document.getElementById("quickViewPrice");
const quickViewDescription = document.getElementById("quickViewDescription");
const quickViewDetails = document.getElementById("quickViewDetails");

function closeQuickView() {
  quickViewModal.classList.remove("active");
  document.body.classList.remove("quick-view-open");
}

function openQuickView(card) {
  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const image = card.querySelector(".product-image img");
  const detailsLink = card.querySelector(".details-button");

  if (!image || !detailsLink) return;

  quickViewImage.src = image.src;
  quickViewImage.alt = image.alt;
  quickViewName.textContent = name;

  quickViewPrice.textContent =
    "₹" + price.toLocaleString("en-IN");

  quickViewDescription.textContent =
    quickViewDescriptions[name] ||
    "Discover timeless elegance with VÉLORA.";

  quickViewDetails.href = detailsLink.href;

  quickViewModal.classList.add("active");
  document.body.classList.add("quick-view-open");
}

// ADD QUICK VIEW BUTTONS TO PRODUCTS

document.querySelectorAll("#productGrid .product-card").forEach(card => {
  const imageWrapper = card.querySelector(".product-image");

  if (!imageWrapper) return;

  const quickViewButton = document.createElement("button");

  quickViewButton.className = "quick-view-button";
  quickViewButton.textContent = "QUICK VIEW";
  quickViewButton.type = "button";
  quickViewButton.setAttribute(
    "aria-label",
    "Quick preview " + card.dataset.name
  );

  quickViewButton.addEventListener("click", () => {
    openQuickView(card);
  });

  imageWrapper.appendChild(quickViewButton);
});

// CLOSE BUTTON

const quickViewClose = quickViewModal.querySelector(
  ".quick-view-close"
);

quickViewClose.addEventListener("click", closeQuickView);

// CLOSE WHEN CLICKING OUTSIDE THE POPUP

quickViewModal.addEventListener("click", event => {
  if (event.target === quickViewModal) {
    closeQuickView();
  }
});

// CLOSE USING ESCAPE KEY

document.addEventListener("keydown", event => {
  if (
    event.key === "Escape" &&
    quickViewModal.classList.contains("active")
  ) {
    closeQuickView();
  }
});


// ==================================
// VÉLORA — BACK TO TOP
// ==================================

const backToTopButton = document.getElementById("backToTop");

if (backToTopButton) {

  // Show button after scrolling down
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTopButton.classList.add("visible");
    } else {
      backToTopButton.classList.remove("visible");
    }
  });

  // Smooth scroll to page top
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

}