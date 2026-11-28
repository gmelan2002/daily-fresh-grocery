// Checkout page logic (Cash on Delivery only)

function renderCheckout() {
  const container = document.getElementById('checkoutContainer');
  if (!container) return;
  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add items before checkout.</p>
        <a href="/shop.html" class="btn btn-gold">Shop Now</a>
      </div>`;
    return;
  }
  const total = cartTotal();
  const delivery = total >= 500 ? 0 : 40;
  const grand = total + delivery;

  container.innerHTML = `
    <div class="checkout-layout">
      <div>
        <div class="form-card">
          <h3>Delivery Details</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" id="cName" placeholder="Your name" value="Guest User" />
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" id="cPhone" placeholder="+91 98765 43210" />
            </div>
            <div class="form-group full">
              <label>Delivery Address</label>
              <textarea id="cAddress" rows="3" placeholder="House no, street, area, city, PIN"></textarea>
            </div>
          </div>
        </div>

        <div class="form-card">
          <h3>Payment Method</h3>
          <div style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:var(--radius-sm);background:var(--bg-elev);border:1px solid var(--border)">
            <span style="font-size:1.4rem">💵</span>
            <div>
              <strong>Cash on Delivery</strong>
              <div style="color:var(--text-dim);font-size:0.85rem">Pay in cash when your order arrives.</div>
            </div>
          </div>
          <p style="font-size:0.8rem;color:var(--text-dim);margin-top:12px">⚠️ Online payment is not available. All orders are Cash on Delivery.</p>
        </div>
      </div>

      <div class="summary-box">
        <h3>Order Summary</h3>
        ${cart.map(i => `
          <div class="summary-row"><span>${i.name} × ${i.qty}</span><span>₹${(i.price*i.qty).toFixed(0)}</span></div>
        `).join('')}
        <div class="summary-row"><span>Subtotal</span><span>₹${total.toFixed(0)}</span></div>
        <div class="summary-row"><span>Delivery</span><span>${delivery === 0 ? 'FREE' : '₹' + delivery}</span></div>
        <div class="summary-row total"><span>Total (COD)</span><span>₹${grand.toFixed(0)}</span></div>
        <button class="btn btn-gold btn-block btn-lg mt-2" id="placeOrderBtn">Place Order (Cash on Delivery)</button>
      </div>
    </div>
  `;

  document.getElementById('placeOrderBtn').addEventListener('click', async () => {
    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Placing order...';
    try {
      await API.post('/api/orders', {
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        total: grand,
        customer: {
          name: document.getElementById('cName').value || 'Guest User',
          address: document.getElementById('cAddress').value || 'Default Address',
          phone: document.getElementById('cPhone').value
        }
      });
      clearCart();
      showOrderPlaced(grand);
    } catch (e) {
      showToast(e.message || 'Order failed', 'error');
      btn.disabled = false;
      btn.textContent = 'Place Order (Cash on Delivery)';
    }
  });
}

function showOrderPlaced(amount) {
  const container = document.getElementById('checkoutContainer');
  container.innerHTML = `
    <div class="pay-success">
      <div class="check">✓</div>
      <h2>Order Placed Successfully!</h2>
      <p style="color:var(--text-muted)">Your order will be delivered soon. Pay ₹${amount.toFixed(0)} in cash on delivery.</p>
      <div style="display:flex;gap:12px;justify-content:center;margin-top:24px;flex-wrap:wrap">
        <a href="/shop.html" class="btn btn-gold">Continue Shopping</a>
        <a href="/account.html" class="btn btn-outline">View Orders</a>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', renderCheckout);