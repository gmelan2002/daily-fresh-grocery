// PWA service worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Main bootstrap
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  if (typeof updateWishlistCount === 'function') updateWishlistCount();

  const menuToggle = document.getElementById('menuToggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const nav = document.querySelector('.nav');
      if (nav) nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
    });
  }

  // Live search suggestions
  const gs = document.getElementById('globalSearch');
  if (gs) {
    let box = document.getElementById('searchSuggest');
    if (!box) {
      box = document.createElement('div');
      box.id = 'searchSuggest';
      box.style.cssText = 'position:absolute;top:100%;left:0;right:0;background:var(--bg);box-shadow:var(--shadow-raised-lg);border-radius:var(--radius-sm);margin-top:6px;z-index:200;max-height:320px;overflow-y:auto;display:none;';
      const wrap = gs.parentElement;
      wrap.style.position = 'relative';
      wrap.appendChild(box);
    }
    let timer = null;
    gs.addEventListener('input', () => {
      clearTimeout(timer);
      const q = gs.value.trim();
      if (!q) { box.style.display = 'none'; return; }
      timer = setTimeout(async () => {
        try {
          const res = await API.get('/api/products?q=' + encodeURIComponent(q));
          const items = (res || []).slice(0, 6);
          if (items.length === 0) { box.style.display = 'none'; return; }
          box.innerHTML = items.map(p => `
            <a href="/product.html?id=${p.id}" style="display:flex;align-items:center;gap:10px;padding:10px 14px;text-decoration:none;color:var(--text);border-bottom:1px solid var(--border)">
              <img src="${p.image}" style="width:36px;height:36px;object-fit:cover;border-radius:6px" onerror="this.style.display='none'" />
              <div>
                <div style="font-weight:600;font-size:0.9rem">${p.name}</div>
                <div style="color:var(--text-dim);font-size:0.8rem">₹${p.price} / ${p.unit}</div>
              </div>
            </a>
          `).join('');
          box.style.display = 'block';
        } catch (e) { box.style.display = 'none'; }
      }, 250);
    });
    gs.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && gs.value.trim()) {
        box.style.display = 'none';
        location.href = '/shop.html?q=' + encodeURIComponent(gs.value.trim());
      }
      if (e.key === 'Escape') box.style.display = 'none';
    });
    document.addEventListener('click', (e) => {
      if (!gs.parentElement.contains(e.target)) box.style.display = 'none';
    });
  }
});