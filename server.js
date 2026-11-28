// Daily Fresh Grocery - Node.js + Express backend (Supabase)
const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env');
  process.exit(1);
}

// Service-role client (server only). Bypasses RLS.
const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

// ---------- middleware ----------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ---------- helpers ----------
async function getUserFromReq(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data || !data.user) return null;
    return data.user;
  } catch (e) { return null; }
}

// ---------- health ----------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'Daily Fresh Grocery API', time: new Date().toISOString() });
});

// ---------- categories ----------
app.get('/api/categories', async (_req, res) => {
  const { data, error } = await supabase.from('categories').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

// ---------- products ----------
app.get('/api/products', async (req, res) => {
  const { q, category, sort, minPrice, maxPrice } = req.query;
  let query = supabase.from('products').select('*');
  if (category && category !== 'all') query = query.eq('category', category);
  if (minPrice) query = query.gte('price', Number(minPrice));
  if (maxPrice) query = query.lte('price', Number(maxPrice));

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });

  let products = data || [];
  if (q) {
    const term = String(q).toLowerCase();
    products = products.filter(p =>
      (p.name || '').toLowerCase().includes(term) ||
      (p.description || '').toLowerCase().includes(term) ||
      (p.category || '').toLowerCase().includes(term)
    );
  }
  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'name') products.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'rating') products.sort((a, b) => (b.rating || 0) - (a.rating || 0));

  res.json(products);
});

app.get('/api/products/:id', async (req, res) => {
  const { data, error } = await supabase.from('products').select('*').eq('id', req.params.id).single();
  if (error || !data) return res.status(404).json({ error: 'Product not found' });
  res.json(data);
});

// ---------- auth (server-side via Supabase admin, avoids email rate limits) ----------
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });
  if (String(password).length < 4) return res.status(400).json({ error: 'Password must be at least 4 chars' });
  try {
    // create user with email confirmed (no email sent)
    const { data: created, error: cErr } = await supabase.auth.admin.createUser({
      email: String(email).toLowerCase(),
      password: String(password),
      email_confirm: true,
      user_metadata: { name: String(name) }
    });
    if (cErr) {
      if (cErr.message && cErr.message.toLowerCase().includes('already')) {
        return res.status(409).json({ error: 'Email already registered' });
      }
      return res.status(400).json({ error: cErr.message });
    }
    // sign in to get session token
    const { data: sessionData, error: sErr } = await supabase.auth.signInWithPassword({
      email: String(email).toLowerCase(),
      password: String(password)
    });
    if (sErr || !sessionData || !sessionData.session) {
      return res.status(500).json({ error: (sErr && sErr.message) || 'Signup succeeded but login failed' });
    }
    const u = sessionData.user;
    res.status(201).json({
      token: sessionData.session.access_token,
      user: { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || name }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    let { data, error } = await supabase.auth.signInWithPassword({
      email: String(email).toLowerCase(),
      password: String(password)
    });
    // auto-confirm legacy unconfirmed accounts
    if (error && /not confirmed/i.test(error.message || '')) {
      const { data: list } = await supabase.auth.admin.listUsers();
      const u = (list && list.users || []).find(x => x.email && x.email.toLowerCase() === String(email).toLowerCase());
      if (u) {
        await supabase.auth.admin.updateUserById(u.id, { email_confirm: true });
        ({ data, error } = await supabase.auth.signInWithPassword({
          email: String(email).toLowerCase(),
          password: String(password)
        }));
      }
    }
    if (error || !data || !data.session) {
      return res.status(401).json({ error: (error && error.message) || 'Invalid email or password' });
    }
    const u = data.user;
    res.json({
      token: data.session.access_token,
      user: { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || u.email.split('@')[0] }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  // client clears token; optionally revoke
  res.json({ ok: true });
});

app.get('/api/auth/me', async (req, res) => {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  // fetch profile
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: (profile && profile.name) || (user.user_metadata && user.user_metadata.name) || user.email.split('@')[0],
      createdAt: (profile && profile.created_at) || user.created_at
    }
  });
});

// ---------- account ----------
app.get('/api/account', async (req, res) => {
  const user = await getUserFromReq(req);
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    const { data: orders } = await supabase.from('orders').select('*, order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false });
    return res.json({
      user: {
        id: user.id,
        name: (profile && profile.name) || user.email.split('@')[0],
        email: user.email,
        memberSince: ((profile && profile.created_at) || user.created_at || '').slice(0, 10)
      },
      orders: (orders || []).map(mapOrder)
    });
  }
  // guest
  const { data: orders } = await supabase.from('orders').select('*, order_items(*)').is('user_id', null).order('created_at', { ascending: false });
  res.json({
    user: { name: 'Guest User', email: 'guest@dailyfresh.local', memberSince: '2026-01-01' },
    orders: (orders || []).map(mapOrder)
  });
});

// ---------- orders ----------
app.get('/api/orders', async (req, res) => {
  const user = await getUserFromReq(req);
  let query = supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
  if (user) query = query.eq('user_id', user.id);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapOrder));
});

app.post('/api/orders', async (req, res) => {
  const { items, total, customer } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  const user = await getUserFromReq(req);
  const orderId = 'ORD-' + Date.now();
  const orderTotal = Number(total) || items.reduce((s, i) => s + i.price * i.qty, 0);

  const { error: oErr } = await supabase.from('orders').insert({
    id: orderId,
    user_id: user ? user.id : null,
    total: orderTotal,
    customer_name: (customer && customer.name) || (user ? (user.user_metadata && user.user_metadata.name) || user.email.split('@')[0] : 'Guest User'),
    customer_address: (customer && customer.address) || 'Default Address',
    customer_phone: (customer && customer.phone) || '',
    status: 'Placed'
  });
  if (oErr) return res.status(500).json({ error: oErr.message });

  const rows = items.map(i => ({
    order_id: orderId,
    product_id: i.id,
    product_name: i.name,
    price: i.price,
    qty: i.qty
  }));
  const { error: iErr } = await supabase.from('order_items').insert(rows);
  if (iErr) return res.status(500).json({ error: iErr.message });

  const { data: created } = await supabase.from('orders').select('*, order_items(*)').eq('id', orderId).single();
  res.status(201).json(mapOrder(created));
});

// ---------- dummy pay (kept for compat) ----------
app.post('/api/checkout/pay', (req, res) => {
  const { amount, method } = req.body || {};
  setTimeout(() => {
    res.json({ success: true, transactionId: 'TXN-' + Date.now(), amount: Number(amount) || 0, method: method || 'cod', message: 'Payment Successful' });
  }, 400);
});

// ---------- reviews ----------
app.get('/api/reviews/:productId', async (req, res) => {
  const { data, error } = await supabase.from('reviews').select('*').eq('product_id', req.params.productId).order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/reviews', async (req, res) => {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ error: 'Login required to review' });
  const { productId, rating, comment } = req.body || {};
  if (!productId || !rating) return res.status(400).json({ error: 'productId and rating required' });
  const { data: profile } = await supabase.from('profiles').select('name').eq('id', user.id).single();
  const { data, error } = await supabase.from('reviews').insert({
    product_id: productId,
    user_id: user.id,
    user_name: (profile && profile.name) || user.email.split('@')[0],
    rating: Number(rating),
    comment: comment || ''
  }).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

app.delete('/api/reviews/:id', async (req, res) => {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { error } = await supabase.from('reviews').delete().eq('id', req.params.id).eq('user_id', user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

// ---------- map order ----------
function mapOrder(o) {
  const items = (o.order_items || []).map(i => ({
    id: i.product_id,
    name: i.product_name,
    price: Number(i.price),
    qty: i.qty
  }));
  return {
    id: o.id,
    userId: o.user_id,
    items,
    total: Number(o.total),
    customer: { name: o.customer_name, address: o.customer_address, phone: o.customer_phone },
    status: o.status,
    createdAt: o.created_at
  };
}

// ---------- admin helpers ----------
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
async function isAdmin(user) {
  if (!user) return false;
  if (ADMIN_EMAILS.includes((user.email || '').toLowerCase())) return true;
  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  return !!(profile && profile.is_admin);
}
async function adminMiddleware(req, res, next) {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!(await isAdmin(user))) return res.status(403).json({ error: 'Admin only' });
  req.user = user;
  next();
}

// ---------- admin routes ----------
app.get('/api/admin/stats', adminMiddleware, async (_req, res) => {
  const [products, orders, users] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id,total', { count: 'exact' }),
    supabase.auth.admin.listUsers()
  ]);
  const revenue = (orders.data || []).reduce((s, o) => s + Number(o.total || 0), 0);
  res.json({
    products: (products.count || 0),
    orders: (orders.count || 0),
    users: (users.data && users.data.users ? users.data.users.length : 0),
    revenue
  });
});

app.get('/api/admin/products', adminMiddleware, async (_req, res) => {
  const { data, error } = await supabase.from('products').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/admin/products', adminMiddleware, async (req, res) => {
  const p = req.body || {};
  if (!p.name || !p.price) return res.status(400).json({ error: 'name and price required' });
  // auto id
  if (!p.id) {
    const { data: max } = await supabase.from('products').select('id').order('id', { ascending: false }).limit(1).single();
    p.id = (max && max.id ? max.id : 0) + 1;
  }
  const { data, error } = await supabase.from('products').insert(p).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

app.put('/api/admin/products/:id', adminMiddleware, async (req, res) => {
  const { data, error } = await supabase.from('products').update(req.body || {}).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/admin/products/:id', adminMiddleware, async (req, res) => {
  const { error } = await supabase.from('products').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

app.get('/api/admin/orders', adminMiddleware, async (_req, res) => {
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapOrder));
});

app.patch('/api/admin/orders/:id', adminMiddleware, async (req, res) => {
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'status required' });
  const { data, error } = await supabase.from('orders').update({ status }).eq('id', req.params.id).select('*, order_items(*)').single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(mapOrder(data));
});

app.get('/api/admin/users', adminMiddleware, async (_req, res) => {
  const { data, error } = await supabase.auth.admin.listUsers();
  if (error) return res.status(500).json({ error: error.message });
  res.json((data.users || []).map(u => ({ id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || '', created_at: u.created_at })));
});

// ---------- static frontend ----------
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🛒 Daily Fresh Grocery running at http://localhost:${PORT}\n`);
});