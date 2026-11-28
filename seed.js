// Seed Supabase with categories and products from JSON files
// Run: node seed.js (after running supabase_schema.sql in SQL editor)
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

async function main() {
  const categories = JSON.parse(fs.readFileSync('./data/categories.json', 'utf8'));
  const products = JSON.parse(fs.readFileSync('./data/products.json', 'utf8'));

  console.log('Seeding categories...');
  const { error: cErr } = await supabase.from('categories').upsert(categories.map(c => ({
    id: c.id, name: c.name, icon: c.icon, image: c.image
  })), { onConflict: 'id' });
  if (cErr) console.error('categories error:', cErr.message);
  else console.log('categories done:', categories.length);

  console.log('Seeding products...');
  // batch in chunks of 50
  const chunk = 50;
  for (let i = 0; i < products.length; i += chunk) {
    const batch = products.slice(i, i + chunk).map(p => ({
      id: p.id, name: p.name, category: p.category, price: p.price, unit: p.unit,
      image: p.image, rating: p.rating, stock: p.stock, description: p.description
    }));
    const { error: pErr } = await supabase.from('products').upsert(batch, { onConflict: 'id' });
    if (pErr) console.error('products batch error:', pErr.message);
    else console.log('products batch done:', i + batch.length, '/', products.length);
  }
  console.log('SEED COMPLETE');
}

main().catch(e => { console.error(e); process.exit(1); });