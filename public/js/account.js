// Account page
let currentOrders = [];

async function reorderItems(orderId) {
  const order = currentOrders.find(o => o.id === orderId);
  if (!order) { showToast('Order not found', 'error'); return; }
  for (const item of order.items) {
    await addToCart(item.id, item.qty);
  }
  showToast('Items added to cart', 'success');
  setTimeout(() => location.href = '/cart.html', 800);
}

async function renderAccount() {
  const container = document.getElementById('accountContainer');
  if (!container) return;
  try {
    const data = await API.get('/api/account');
    const u = data.user;
    const orders = data.orders || [];
    currentOrders = orders;
    const loggedIn = !!localStorage.getItem('dfg_token');
    container.innerHTML = `
      ${!loggedIn ? `<div class="form-card" style="margin-bottom:20px;text-align:center">
        <p style="color:var(--text-muted)">You are browsing as a guest. <a href="/login.html">Login</a> or <a href="/signup.html">Sign Up</a> to track orders across devices.</p>
      </div>` : ''}
      <div class="account-grid">
        <div>
          <div class="profile-card">
            <div class="avatar">${(u.name || 'G').charAt(0).toUpperCase()}</div>
            <h3>${u.name}</h3>
            <p style="color:var(--text-muted);font-size:0.9rem">${u.email}</p>
            <p style="color:var(--text-dim);font-size:0.8rem;margin-top:8px">Member since ${u.memberSince}</p>
            <div style="margin-top:16px">
              <span class="badge badge-gold">${loggedIn ? 'Member' : 'Guest Account'}</span>
            </div>
          </div>
        </div>
        <div>
          <h3 style="margin-bottom:14px">Order History</h3>
          ${orders.length === 0 ? `
            <div class="empty-state">
              <div class="icon">📦</div>
              <h3>No orders yet</h3>
              <p>Start shopping to see your orders here.</p>
              <a href="/shop.html" class="btn btn-gold mt-2">Shop Now</a>
            </div>
          ` : orders.map(o => `
            <div class="order-card">
              <div class="head">
                <div>
                  <strong>${o.id}</strong>
                  <div style="color:var(--text-dim);font-size:0.8rem">${new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <span class="order-status">${o.status}</span>
              </div>
              <div style="color:var(--text-muted);font-size:0.9rem;margin-bottom:8px">
                ${o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}
              </div>
              <div class="flex-between">
                <span style="color:var(--text-dim);font-size:0.85rem">${o.items.length} item(s)</span>
                <strong style="color:var(--accent)">₹${Number(o.total).toFixed(0)}</strong>
              </div>
              <button class="btn btn-outline btn-sm mt-1" onclick="reorderItems('${o.id}')">🔁 Reorder</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } catch (e) {
    container.innerHTML = '<div class="empty-state"><div class="icon">❌</div><h3>Failed to load account</h3></div>';
  }
}

document.addEventListener('DOMContentLoaded', renderAccount);