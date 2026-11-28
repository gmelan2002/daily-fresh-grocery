// API helper
const API = {
  base: '',
  async request(path, opts = {}) {
    const res = await fetch(this.base + path, {
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    if (!res.ok) {
      let msg = 'Request failed';
      try { const d = await res.json(); msg = d.error || msg; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  },
  get(path) { return this.request(path); },
  post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body || {}) }); }
};

// Toast helper
function showToast(message, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = message;
  t.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// Product card template (shared)
function productCard(p) {
  const img = p.image || '/images/products/placeholder.jpg';
  const wished = isInWishlist ? isInWishlist(p.id) : false;
  return `
    <div class="card product-card">
      <a href="/product.html?id=${p.id}">
        <div class="img-wrap">
          <img src="${img}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'" />
          ${p.rating >= 4.7 ? '<span class="badge badge-gold badge-top">Top Rated</span>' : ''}
          <button class="wish-btn ${wished ? 'active' : ''}" data-id="${p.id}" aria-label="Wishlist" style="position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:50%;background:var(--bg);box-shadow:var(--shadow-raised-sm);border:none;cursor:pointer;font-size:1rem">${wished ? '❤️' : '🤍'}</button>
        </div>
      </a>
      <div class="info">
        <div class="cat">${p.category}</div>
        <a href="/product.html?id=${p.id}" style="text-decoration:none"><div class="name">${p.name}</div></a>
        <div class="rating">${'★'.repeat(Math.round(p.rating))} <span style="color:var(--text-dim);font-size:0.8rem">${p.rating}</span></div>
        <div class="price-row">
          <div>
            <span class="price">₹${p.price}</span>
            <span class="unit"> / ${p.unit}</span>
          </div>
        </div>
        <button class="btn btn-gold btn-sm add-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>
  `;
}

function bindAddButtons(root = document) {
  root.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id');
      addToCart(id, 1);
    });
  });
  root.querySelectorAll('.wish-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const added = toggleWishlist(id);
      btn.textContent = added ? '❤️' : '🤍';
      btn.classList.toggle('active', added);
      showToast(added ? 'Added to wishlist' : 'Removed from wishlist', 'success');
    });
  });
}