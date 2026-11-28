// Cart state (localStorage)
const CART_KEY = 'dfg_cart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = count);
}

async function addToCart(productId, qty = 1) {
  // fetch product to get details
  let product = null;
  try { product = await API.get('/api/products/' + productId); }
  catch (e) { showToast('Product not found', 'error'); return; }

  const cart = getCart();
  const existing = cart.find(i => String(i.id) === String(productId));
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      image: product.image,
      qty: qty
    });
  }
  saveCart(cart);
  showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
  let cart = getCart().filter(i => String(i.id) !== String(productId));
  saveCart(cart);
  if (typeof renderCartPage === 'function') renderCartPage();
}

function updateQty(productId, qty) {
  const cart = getCart();
  const item = cart.find(i => String(i.id) === String(productId));
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
  if (typeof renderCartPage === 'function') renderCartPage();
}

function cartTotal() {
  return getCart().reduce((s, i) => s + i.price * i.qty, 0);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartCount();
}

function renderCartPage() {
  const container = document.getElementById('cartContainer');
  if (!container) return;
  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add some fresh groceries to get started.</p>
        <a href="/shop.html" class="btn btn-gold mt-2">Shop Now</a>
      </div>`;
    return;
  }
  const total = cartTotal();
  const delivery = total >= 500 ? 0 : 40;
  const grand = total + delivery;
  container.innerHTML = `
    <div class="cart-layout">
      <div>
        ${cart.map(i => `
          <div class="cart-item">
            <img src="${i.image}" alt="${i.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'" />
            <div>
              <div class="name">${i.name}</div>
              <div class="price">₹${i.price} <span style="color:var(--text-dim);font-weight:400;font-size:0.85rem">/ ${i.unit}</span></div>
              <div class="qty-control">
                <button onclick="updateQty(${i.id}, ${i.qty - 1})">−</button>
                <span>${i.qty}</span>
                <button onclick="updateQty(${i.id}, ${i.qty + 1})">+</button>
                <button class="btn btn-outline btn-sm" onclick="removeFromCart(${i.id})" style="margin-left:8px">Remove</button>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700;color:var(--accent)">₹${(i.price * i.qty).toFixed(0)}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="summary-box">
        <h3>Order Summary</h3>
        <div class="summary-row"><span>Subtotal</span><span>₹${total.toFixed(0)}</span></div>
        <div class="summary-row"><span>Delivery</span><span>${delivery === 0 ? 'FREE' : '₹' + delivery}</span></div>
        ${total < 500 ? '<div class="summary-row" style="font-size:0.8rem;color:var(--text-dim)"><span>Add ₹' + (500-total) + ' more for free delivery</span></div>' : ''}
        <div class="summary-row total"><span>Total</span><span>₹${grand.toFixed(0)}</span></div>
        <a href="/checkout.html" class="btn btn-gold btn-block btn-lg mt-2">Proceed to Checkout</a>
        <a href="/shop.html" class="btn btn-outline btn-block mt-1">Continue Shopping</a>
      </div>
    </div>
  `;
}

// init count on load
document.addEventListener('DOMContentLoaded', updateCartCount);