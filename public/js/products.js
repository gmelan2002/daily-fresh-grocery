// Shop page + product detail logic

let allProducts = [];
let allCategories = [];
let filteredList = [];
let visibleCount = 12;

async function initShop() {
  try {
    [allProducts, allCategories] = await Promise.all([
      API.get('/api/products'),
      API.get('/api/categories')
    ]);
  } catch (e) {
    showToast('Failed to load products', 'error');
    return;
  }

  // populate category select + pills
  const sel = document.getElementById('filterCat');
  const pills = document.getElementById('catPills');
  sel.innerHTML = '<option value="all">All Categories</option>' +
    allCategories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');

  pills.innerHTML = `<span class="cat-pill active" data-cat="all">All</span>` +
    allCategories.map(c => `<span class="cat-pill" data-cat="${c.id}">${c.icon} ${c.name}</span>`).join('');

  // read query params
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const cat = params.get('cat');
  const sort = params.get('sort');
  if (q) document.getElementById('filterSearch').value = q;
  if (cat) {
    document.getElementById('filterCat').value = cat;
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === cat));
  }
  if (sort) document.getElementById('filterSort').value = sort;

  applyFilters();

  // events
  ['filterSearch','filterCat','filterSort','filterPrice','filterInStock'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => { applyFilters(); updatePriceLabel(); });
    if (el && el.tagName === 'SELECT') el.addEventListener('change', applyFilters);
    if (el && el.type === 'checkbox') el.addEventListener('change', applyFilters);
  });
  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('filterSearch').value = '';
    document.getElementById('filterCat').value = 'all';
    document.getElementById('filterSort').value = '';
    document.getElementById('filterPrice').value = 500;
    document.getElementById('filterInStock').checked = false;
    updatePriceLabel();
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === 'all'));
    applyFilters();
  });

  // pill clicks
  pills.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    document.getElementById('filterCat').value = pill.dataset.cat;
    applyFilters();
  });
}

function updatePriceLabel() {
  const v = document.getElementById('filterPrice').value;
  document.getElementById('priceVal').textContent = v;
}

function applyFilters() {
  const q = document.getElementById('filterSearch').value.trim().toLowerCase();
  const cat = document.getElementById('filterCat').value;
  const sort = document.getElementById('filterSort').value;
  const maxPrice = Number(document.getElementById('filterPrice').value);
  const inStock = document.getElementById('filterInStock').checked;

  let list = allProducts.slice();
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q));
  if (cat && cat !== 'all') list = list.filter(p => p.category === cat);
  list = list.filter(p => p.price <= maxPrice);
  if (inStock) list = list.filter(p => (p.stock || 0) > 0);
  if (sort === 'price-asc') list.sort((a,b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a,b) => b.price - a.price);
  else if (sort === 'name') list.sort((a,b) => a.name.localeCompare(b.name));
  else if (sort === 'rating') list.sort((a,b) => (b.rating||0) - (a.rating||0));

  filteredList = list;
  visibleCount = 12;
  renderProductGrid();
}

function renderProductGrid() {
  const grid = document.getElementById('productGrid');
  const count = document.getElementById('resultCount');
  count.textContent = `${filteredList.length} product${filteredList.length !== 1 ? 's' : ''} found`;

  if (filteredList.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="icon">🔍</div><h3>No products found</h3><p>Try different filters.</p></div>`;
    return;
  }
  const visible = filteredList.slice(0, visibleCount);
  grid.innerHTML = visible.map(p => productCard(p)).join('') +
    (visibleCount < filteredList.length ? `<div style="grid-column:1/-1;text-align:center;margin-top:16px"><button class="btn btn-outline" id="loadMoreBtn">Load more (${filteredList.length - visibleCount} remaining)</button></div>` : '');
  bindAddButtons(grid);
  const lm = document.getElementById('loadMoreBtn');
  if (lm) lm.addEventListener('click', () => { visibleCount += 12; renderProductGrid(); });
}

// Product detail
async function loadProductDetail() {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const container = document.getElementById('productDetail');
  const bc = document.getElementById('breadcrumb');
  if (!id) {
    container.innerHTML = '<div class="empty-state"><div class="icon">❌</div><h3>No product selected</h3><a href="/shop.html" class="btn btn-gold">Browse products</a></div>';
    return;
  }
  try {
    const p = await API.get('/api/products/' + id);
    document.title = p.name + ' - Daily Fresh Grocery';
    bc.innerHTML = `<a href="/">Home</a> / <a href="/shop.html">Shop</a> / <span>${p.name}</span>`;
    container.innerHTML = `
      <div class="pd-layout">
        <div class="pd-image">
          <img src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=600'" />
        </div>
        <div class="pd-info">
          <div class="cat" style="color:var(--text-dim);text-transform:uppercase;font-size:0.8rem;letter-spacing:0.05em">${p.category}</div>
          <h1>${p.name}</h1>
          <div class="rating stars">${'★'.repeat(Math.round(p.rating))} <span style="color:var(--text-muted);font-size:0.9rem">${p.rating} / 5</span></div>
          <div class="price">₹${p.price} <span class="unit">/ ${p.unit}</span></div>
          <p class="desc">${p.description}</p>
          <div class="pd-qty">
            <span style="color:var(--text-muted)">Quantity:</span>
            <div class="qty-control">
              <button id="qtyMinus">−</button>
              <span id="qtyVal">1</span>
              <button id="qtyPlus">+</button>
            </div>
            <span style="color:var(--text-dim);font-size:0.85rem">Stock: ${p.stock}</span>
          </div>
          <div class="pd-actions">
            <button class="btn btn-gold btn-lg" id="addCartBtn">Add to Cart</button>
            <a href="/cart.html" class="btn btn-outline btn-lg">Go to Cart</a>
          </div>
        </div>
      </div>
      <div style="margin-top:40px">
        <h3>Reviews</h3>
        <div id="reviewsList" style="margin-top:16px"></div>
        <div class="form-card" style="margin-top:20px">
          <h4>Write a review</h4>
          <div style="display:flex;gap:8px;margin:10px 0">
            <select id="revRating" style="width:120px">
              <option value="5">★★★★★ 5</option>
              <option value="4">★★★★ 4</option>
              <option value="3">★★★ 3</option>
              <option value="2">★★ 2</option>
              <option value="1">★ 1</option>
            </select>
          </div>
          <textarea id="revComment" rows="3" placeholder="Share your experience..." style="width:100%;margin-bottom:10px"></textarea>
          <button class="btn btn-gold" id="submitReviewBtn">Submit Review</button>
          <div id="revError" style="color:var(--danger);font-size:0.85rem;margin-top:8px;min-height:18px"></div>
        </div>
      </div>
    `;
    let qty = 1;
    const qtyVal = document.getElementById('qtyVal');
    document.getElementById('qtyMinus').addEventListener('click', () => { if (qty > 1) { qty--; qtyVal.textContent = qty; } });
    document.getElementById('qtyPlus').addEventListener('click', () => { if (qty < p.stock) { qty++; qtyVal.textContent = qty; } });
    document.getElementById('addCartBtn').addEventListener('click', async () => {
      await addToCart(p.id, qty);
    });

    // reviews
    async function loadReviews() {
      const list = document.getElementById('reviewsList');
      try {
        const reviews = await API.get('/api/reviews/' + p.id);
        if (!reviews.length) { list.innerHTML = '<p class="text-muted">No reviews yet. Be the first!</p>'; return; }
        list.innerHTML = reviews.map(r => `
          <div class="card" style="padding:14px;margin-bottom:10px">
            <div class="flex-between">
              <strong>${r.user_name || 'User'}</strong>
              <span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>
            </div>
            <p style="margin:6px 0 0;color:var(--text-muted);font-size:0.9rem">${r.comment || ''}</p>
            <div style="color:var(--text-dim);font-size:0.75rem;margin-top:6px">${new Date(r.created_at).toLocaleDateString()}</div>
          </div>
        `).join('');
      } catch (e) { list.innerHTML = '<p class="text-muted">Could not load reviews.</p>'; }
    }
    loadReviews();

    document.getElementById('submitReviewBtn').addEventListener('click', async () => {
      const errEl = document.getElementById('revError');
      errEl.textContent = '';
      const rating = document.getElementById('revRating').value;
      const comment = document.getElementById('revComment').value.trim();
      try {
        await API.post('/api/reviews', { productId: p.id, rating: Number(rating), comment });
        document.getElementById('revComment').value = '';
        showToast('Review submitted', 'success');
        loadReviews();
      } catch (e) {
        errEl.textContent = e.message || 'Failed to submit review';
        if (e.message && e.message.toLowerCase().includes('login')) {
          errEl.innerHTML = 'Please <a href="/login.html">login</a> to review.';
        }
      }
    });
  } catch (e) {
    container.innerHTML = '<div class="empty-state"><div class="icon">❌</div><h3>Product not found</h3><a href="/shop.html" class="btn btn-gold">Browse products</a></div>';
  }
}