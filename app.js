const WHATSAPP_NUMBER = "8801576535042";
const BKASH_NUMBER = "01828743098";

let products = [];
let activeCategory = "all";
let cart = JSON.parse(localStorage.getItem("jequelin_cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("jequelin_wishlist") || "[]");
let showingWishlist = false;

const fmt = (n) => "৳" + Number(n).toLocaleString("en-BD");

function makeFallbackDataUrl(title, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
    <rect width="600" height="750" fill="#2A211D"/>
    <rect x="34" y="34" width="532" height="682" rx="18" fill="#FAF7F2"/>
    <rect x="64" y="70" width="472" height="490" rx="12" fill="#E8DFD3"/>
    <path d="M90 120 H510 M90 170 H510 M90 220 H510 M90 460 H510 M90 510 H510" stroke="#B88A44" stroke-width="5" stroke-dasharray="14 10"/>
    <circle cx="300" cy="315" r="92" fill="#7A2326" opacity="0.14"/>
    <text x="300" y="305" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#1E1815">JEQUELIN</text>
    <text x="300" y="348" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#6A5D55">${color}</text>
    <text x="300" y="618" text-anchor="middle" font-family="Georgia, serif" font-size="25" fill="#1E1815">${title.slice(0, 32)}</text>
    <text x="300" y="654" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#7A2326">Place clean photo in images/</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

async function loadProducts() {
  const res = await fetch("data/products.json");
  products = await res.json();
  renderProducts();
  updateCartBadge();
}

function getFilteredProducts() {
  const q = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const sort = document.getElementById("sortSelect").value;
  let list = products.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchQuery = !q || `${p.name} ${p.color} ${p.size} ${p.category}`.toLowerCase().includes(q);
    const matchSaved = !showingWishlist || wishlist.includes(p.id);
    return matchSaved && matchCat && matchQuery;
  });
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const list = getFilteredProducts();
  document.getElementById("resultCount").textContent = `${list.length} items`;

  grid.innerHTML = list.map((p) => {
    const fallback = makeFallbackDataUrl(p.name, p.color);
    return `
      <article class="card">
        <div class="thumb-wrap">
          <span class="badge">${p.category}</span>
          <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='${fallback}';">
        </div>
        <div class="card-body">
          <div class="card-title">${p.name}</div>
          <div class="card-meta">${p.color}${p.size ? ` · ${p.size}` : ""}</div>
          <div class="card-foot">
            <span class="price">${fmt(p.price)}</span>
            <div class="card-actions">
              <button class="btn btn-sm" onclick="toggleWishlist(${p.id})" aria-label="Save ${p.name}">${wishlist.includes(p.id) ? "♥" : "♡"}</button>
              <button class="btn btn-sm" onclick="openQuickView(${p.id})">View</button>
              <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">Add</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function updateWishlistBadge() {
  document.getElementById("wishlistCount").textContent = wishlist.length;
  const filter = document.getElementById("wishlistFilter");
  if (filter) filter.classList.toggle("active", showingWishlist);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((itemId) => itemId !== id);
    showToast("Removed from saved items");
  } else {
    wishlist.push(id);
    showToast("Added to saved items");
  }
  localStorage.setItem("jequelin_wishlist", JSON.stringify(wishlist));
  updateWishlistBadge();
  renderProducts();
}

function toggleWishlistView() {
  showingWishlist = !showingWishlist;
  updateWishlistBadge();
  renderProducts();
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
}

function openQuickView(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  const fallback = makeFallbackDataUrl(p.name, p.color);
  document.getElementById("modalContent").innerHTML = `
    <div class="thumb-wrap" style="border-radius:14px;">
      <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='${fallback}';">
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="eyebrow" style="color:var(--accent);margin:0;">${p.category.toUpperCase()}</div>
      <h3 style="font-family:'Cormorant Garamond',serif;font-size:1.9rem;">${p.name}</h3>
      <div class="price" style="font-size:1.3rem;">${fmt(p.price)}</div>
      <p style="color:var(--muted);font-size:0.94rem;">${p.desc}</p>
      <p style="font-size:0.88rem;"><strong>Color:</strong> ${p.color}${p.size ? `<br><strong>Size:</strong> ${p.size}` : ""}</p>
      <div style="display:flex;gap:10px;margin-top:auto;">
        <button class="btn btn-primary" onclick="addToCart(${p.id});closeModal();">Add to Bag</button>
        <button class="btn" onclick="closeModal()">Close</button>
      </div>
    </div>
  `;
  document.getElementById("modalBackdrop").classList.add("open");
}

function closeModal(e) {
  if (!e || e.target.id === "modalBackdrop") {
    document.getElementById("modalBackdrop").classList.remove("open");
  }
}

function addToCart(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  const found = cart.find((item) => item.id === id);
  if (found) found.qty += 1;
  else cart.push({ id: p.id, name: p.name, price: p.price, size: p.size || "", qty: 1 });
  saveCart();
  openDrawer();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
}

function saveCart() {
  localStorage.setItem("jequelin_cart", JSON.stringify(cart));
  renderCart();
  updateCartBadge();
}

function updateCartBadge() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById("cartCount").textContent = totalQty;
}

function openDrawer() {
  renderCart();
  document.getElementById("drawerBackdrop").classList.add("open");
}

function closeDrawer(e) {
  if (!e || e.target.id === "drawerBackdrop") {
    document.getElementById("drawerBackdrop").classList.remove("open");
  }
}

function renderCart() {
  const box = document.getElementById("cartItems");
  const zone = document.getElementById("deliveryZone").value;
  const delivery = cart.length ? (zone === "inside" ? 80 : 130) : 0;
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (!cart.length) {
    box.innerHTML = `<p style="color:var(--muted);">Your bag is empty. Add a Puan or Combo Set to order.</p>`;
  } else {
    box.innerHTML = cart.map((item) => `
      <div class="cart-item">
        <div>
          <div style="font-weight:600;font-size:0.92rem;">${item.name}</div>
          <div style="font-size:0.8rem;color:var(--muted);">${item.size ? `${item.size} · ` : ""}${fmt(item.price)}</div>
        </div>
        <div class="qty-box">
          <button onclick="changeQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `).join("");
  }

  document.getElementById("subtotalText").textContent = fmt(subtotal);
  document.getElementById("deliveryText").textContent = fmt(delivery);
  document.getElementById("totalText").textContent = fmt(subtotal + delivery);
}

function updatePaymentOptions() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked');
  const isBkash = selected && selected.value === "bKash Send Money";
  document.querySelectorAll(".payment-option").forEach((option) => {
    option.classList.toggle("selected", option.querySelector('input[type="radio"]').checked);
  });
  document.getElementById("bkashInstructions").hidden = !isBkash;
}

async function copyBkashNumber() {
  try {
    await navigator.clipboard.writeText(BKASH_NUMBER);
    showToast("bKash number copied");
  } catch {
    const field = document.createElement("textarea");
    field.value = BKASH_NUMBER;
    document.body.appendChild(field);
    field.select();
    document.execCommand("copy");
    field.remove();
    showToast("bKash number copied");
  }
}

function submitOrder(e) {
  e.preventDefault();
  if (!cart.length) return alert("Please add at least one item first.");

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  if (!/^[+0-9\\s-]{8,16}$/.test(phone)) return alert("Please enter a valid phone number.");
  const address = document.getElementById("custAddress").value.trim();
  const payment = document.getElementById("paymentMethod").value;
  const trx = document.getElementById("trxId").value.trim();
  const zone = document.getElementById("deliveryZone").value;
  const delivery = zone === "inside" ? 80 : 130;
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const lines = cart.map((i, idx) => `${idx + 1}. ${i.name}${i.size ? ` (${i.size})` : ""} x${i.qty} = ${fmt(i.price * i.qty)}`).join("%0A");
  const msg =
    `*JEQUELIN FASHION HOUSE - Order*%0A` +
    `Name: ${encodeURIComponent(name)}%0A` +
    `Phone: ${encodeURIComponent(phone)}%0A` +
    `Address: ${encodeURIComponent(address)}%0A` +
    `Payment: ${encodeURIComponent(payment)}${trx ? ` (TrxID: ${encodeURIComponent(trx)})` : ""}%0A%0A` +
    `${lines}%0A` +
    `Subtotal: ${fmt(subtotal)}%0A` +
    `Delivery: ${fmt(delivery)}%0A` +
    `*Total: ${fmt(subtotal + delivery)}*`;

  const orderWindow = window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
  if (!orderWindow) alert("Please allow pop-ups to continue to WhatsApp.");
}

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.cat;
    renderProducts();
  });
});
document.getElementById("searchInput").addEventListener("input", renderProducts);
document.getElementById("sortSelect").addEventListener("change", renderProducts);
document.getElementById("deliveryZone").addEventListener("change", renderCart);
document.getElementById("orderForm").addEventListener("submit", submitOrder);
document.querySelectorAll('input[name="paymentMethod"]').forEach((input) => input.addEventListener("change", updatePaymentOptions));
updatePaymentOptions();

loadProducts();