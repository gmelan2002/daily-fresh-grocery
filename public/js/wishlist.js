// Wishlist (localStorage)
const WISH_KEY = 'dfg_wishlist';

function getWishlist() {
  try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; }
  catch (e) { return []; }
}
function saveWishlist(w) {
  localStorage.setItem(WISH_KEY, JSON.stringify(w));
  updateWishlistCount();
}
function isInWishlist(id) {
  return getWishlist().includes(String(id));
}
function toggleWishlist(id) {
  const w = getWishlist();
  const idx = w.indexOf(String(id));
  if (idx >= 0) w.splice(idx, 1);
  else w.push(String(id));
  saveWishlist(w);
  return idx < 0;
}
function updateWishlistCount() {
  const n = getWishlist().length;
  document.querySelectorAll('#wishCount').forEach(el => el.textContent = n);
}
document.addEventListener('DOMContentLoaded', updateWishlistCount);