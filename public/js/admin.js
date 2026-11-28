// Admin panel logic
async function adminInit() {
  const gate = document.getElementById('adminGate');
  const content = document.getElementById('adminContent');
  try {
    const me = await API.get('/api/auth/me');
    // check admin by trying stats endpoint
    const stats = await API.get('/api/admin/stats');
    gate.style.display = 'none';
    content.style.display = 'block';
    renderStats(stats);
    loadProductsTab();
    loadCategoriesForForm();
  } catch (e) {
    gate.innerHTML = `<div class="empty-state"><div class="icon">🔒</div><h3>Admin access required</h3><p>${e.message || 'Not authorized'}</p><a href="/login.html" class="btn btn-gold">Login</a></div>`;
  }
}

function renderStats(s) {
  document.getElementById('statsBox').innerHTML = `
    <div class="feature"><div class="icon">📦</div><h4>${s.products}</h4><p>Products</p></div>
    <div class="feature"><div class="icon">🧾</div><h4>${s.orders}</h4><p>Orders</p></div>
    <div class="feature"><div class="icon">👥</div><h4>${s.users}</h4><p>Users</p></div>
    <div class="feature"><div class="icon">💰</div><h4>₹${Number(s.revenue).toFixed(0)}</h4><p>Revenue</p></div>
  `;
}

async function loadCategoriesForForm() {
  try {
    const cats = await API.get('/api/categories');
    const sel = document.getElementById('apCat');
    sel.innerHTML = cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  } catch (e) {}
}

async function loadProductsTab() {
  const el = document.getElementById('tab-products');
  el.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const products = await API.get('/api/admin/products');
    el.innerHTML = `
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse">
          <thead><tr style="text-align:left;border-bottom:1px solid var(--border)">
            <th style="padding:8px">ID</th><th style="padding:8px">Name</th><th style="padding:8px">Category</th>
            <th style="padding:8px">Price</th><th style="padding:8px">Stock</th><th style="padding:8px">Actions</th>
          </tr></thead>
          <tbody>
            ${products.map(p => `
              <tr style="border-bottom:1px solid var(--border)">
                <td style="padding:8px">${p.id}</td>
                <td style="padding:8px">${p.name}</td>
                <td style="padding:8px">${p.category}</td>
                <td style="padding:8px">₹${p.price}</td>
                <td style="padding:8px">${p.stock}</td>
                <td style="padding:8px">
                  <button class="btn btn-outline btn-sm" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (e) { el.innerHTML = `<p style="color:var(--danger)">${e.message}</p>`; }
}

async function deleteProduct(id) {
  if (!confirm('Delete product ' + id + '?')) return;
  try {
    await API.request('/api/admin/products/' + id, { method: 'DELETE' });
    showToast('Product deleted', 'success');
    loadProductsTab();
  } catch (e) { showToast(e.message || 'Delete failed', 'error'); }
}

async function loadOrdersTab() {
  const el = document.getElementById('tab-orders');
  el.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const orders = await API.get('/api/admin/orders');
    el.innerHTML = orders.length ? orders.map(o => `
      <div class="order-card">
        <div class="head">
          <div><strong>${o.id}</strong><div style="color:var(--text-dim);font-size:0.8rem">${new Date(o.createdAt).toLocaleString()}</div></div>
          <select onchange="updateOrderStatus('${o.id}', this.value)" style="padding:6px;border-radius:8px">
            ${['Placed','Packed','Shipped','Delivered','Cancelled'].map(s => `<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div style="color:var(--text-muted);font-size:0.9rem">${o.items.map(i=>`${i.name}×${i.qty}`).join(', ')}</div>
        <div class="flex-between" style="margin-top:6px">
          <span style="color:var(--text-dim);font-size:0.85rem">${o.customer.name} • ${o.customer.address}</span>
          <strong style="color:var(--accent)">₹${Number(o.total).toFixed(0)}</strong>
        </div>
      </div>
    `).join('') : '<div class="empty-state"><div class="icon">📦</div><h3>No orders yet</h3></div>';
  } catch (e) { el.innerHTML = `<p style="color:var(--danger)">${e.message}</p>`; }
}

async function updateOrderStatus(id, status) {
  try {
    await API.request('/api/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status }) });
    showToast('Order ' + id + ' → ' + status, 'success');
  } catch (e) { showToast(e.message || 'Update failed', 'error'); }
}

async function loadUsersTab() {
  const el = document.getElementById('tab-users');
  el.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  try {
    const users = await API.get('/api/admin/users');
    el.innerHTML = `
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse">
          <thead><tr style="text-align:left;border-bottom:1px solid var(--border)">
            <th style="padding:8px">ID</th><th style="padding:8px">Name</th><th style="padding:8px">Email</th><th style="padding:8px">Created</th>
          </tr></thead>
          <tbody>
            ${users.map(u => `
              <tr style="border-bottom:1px solid var(--border)">
                <td style="padding:8px;font-size:0.8rem">${u.id}</td>
                <td style="padding:8px">${u.name}</td>
                <td style="padding:8px">${u.email}</td>
                <td style="padding:8px;font-size:0.8rem">${(u.created_at||'').slice(0,10)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (e) { el.innerHTML = `<p style="color:var(--danger)">${e.message}</p>`; }
}

document.addEventListener('DOMContentLoaded', () => {
  adminInit();
  // tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('btn-gold'); b.classList.add('btn-outline'); });
      btn.classList.remove('btn-outline'); btn.classList.add('btn-gold');
      document.querySelectorAll('.admin-tab').forEach(t => t.style.display = 'none');
      document.getElementById('tab-' + btn.dataset.tab).style.display = 'block';
      if (btn.dataset.tab === 'products') loadProductsTab();
      if (btn.dataset.tab === 'orders') loadOrdersTab();
      if (btn.dataset.tab === 'users') loadUsersTab();
    });
  });
  const apSubmit = document.getElementById('apSubmit');
  if (apSubmit) apSubmit.addEventListener('click', async () => {
    const msg = document.getElementById('apMsg');
    msg.textContent = '';
    const product = {
      name: document.getElementById('apName').value.trim(),
      category: document.getElementById('apCat').value,
      price: Number(document.getElementById('apPrice').value),
      unit: document.getElementById('apUnit').value.trim() || '1 pc',
      stock: Number(document.getElementById('apStock').value) || 0,
      rating: Number(document.getElementById('apRating').value) || 4.5,
      image: document.getElementById('apImage').value.trim() || '/images/products/placeholder.jpg',
      description: document.getElementById('apDesc').value.trim()
    };
    try {
      await API.request('/api/admin/products', { method: 'POST', body: JSON.stringify(product) });
      msg.textContent = 'Product added!';
      msg.style.color = 'var(--success)';
      // reset
      ['apName','apPrice','apUnit','apImage','apDesc'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
    } catch (e) { msg.textContent = e.message || 'Failed'; msg.style.color = 'var(--danger)'; }
  });
});