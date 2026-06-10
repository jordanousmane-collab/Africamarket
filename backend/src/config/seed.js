require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, query } = require('./db');

async function seed() {
  console.log('🌱 Démarrage du seed...');

  await query(`
    INSERT INTO categories (name, slug, description, icon) VALUES
      ('Céréales',     'cereales',     'Riz, mil, maïs, sorgho', '🌾'),
      ('Légumes',      'legumes',      'Tomates, oignons, gombo', '🥬'),
      ('Fruits',       'fruits',       'Mangues, papayes, bananes', '🍎'),
      ('Légumineuses', 'legumineuses', 'Arachides, niébé', '🫘'),
      ('Tubercules',   'tubercules',   'Manioc, patate douce', '🥔'),
      ('Épices',       'epices',       'Piment, gingembre', '🌶️'),
      ('Huiles',       'huiles',       'Huile arachide, palme', '🫙')
    ON CONFLICT (slug) DO NOTHING;
  `);
  console.log('✅ Catégories créées');

  const hash = await bcrypt.hash('password123', 12);

  await query(`
    INSERT INTO users (name, email, phone, password_hash, role, region, is_active, is_verified)
    VALUES ('Admin Konaté', 'admin@africamarket.sn', '338001234', $1, 'admin', 'Dakar', true, true)
    ON CONFLICT (email) DO NOTHING;
  `, [hash]);

  await query(`
    INSERT INTO users (name, email, phone, password_hash, role, region, is_active, is_verified)
    VALUES ('Djibril Fall', 'djibril@gmail.com', '771234567', $1, 'buyer', 'Dakar', true, true)
    ON CONFLICT (email) DO NOTHING;
  `, [hash]);

  const vendors = [
    { name:'Ibrahima Diallo', email:'ibrahima@gmail.com', phone:'772345678', region:'Ziguinchor' },
    { name:'Aminata Sarr',    email:'aminata@gmail.com',  phone:'773456789', region:'Thiès'      },
    { name:'Moussa Ndiaye',   email:'moussa@gmail.com',   phone:'774567890', region:'Louga'      },
    { name:'Fatou Cissé',     email:'fatou@gmail.com',    phone:'775678901', region:'Kolda'      },
  ];

  const vendorIds = [];
  for (const v of vendors) {
    const r = await query(`
      INSERT INTO users (name, email, phone, password_hash, role, region, is_active, is_verified)
      VALUES ($1, $2, $3, $4, 'vendor', $5, true, true)
      ON CONFLICT (email) DO UPDATE SET updated_at = NOW()
      RETURNING id;
    `, [v.name, v.email, v.phone, hash, v.region]);
    vendorIds.push(r.rows[0].id);

    await query(`
      INSERT INTO vendor_profiles (user_id, shop_name, region, is_verified, rating)
      VALUES ($1, $2, $3, true, $4)
      ON CONFLICT (user_id) DO NOTHING;
    `, [r.rows[0].id, `Boutique ${v.name.split(' ')[0]}`, v.region, (4.3 + Math.random() * 0.7).toFixed(1)]);
  }
  console.log('✅ Utilisateurs créés');

  const catRes = await query('SELECT id, slug FROM categories');
  const cats = {};
  catRes.rows.forEach(c => cats[c.slug] = c.id);

  const products = [
    { name:'Riz Parfumé de Casamance', cat:'cereales',     price:850,  unit:'sac 50kg',    stock:120, sold:340, vi:0, organic:true,  desc:'Riz local de haute qualité.' },
    { name:'Maïs Jaune de Thiès',      cat:'cereales',     price:320,  unit:'sac 25kg',    stock:85,  sold:210, vi:1, organic:false, desc:'Maïs jaune séché.' },
    { name:'Tomates Fraîches Bio',     cat:'legumes',      price:1200, unit:'caisse 10kg', stock:30,  sold:520, vi:0, organic:true,  desc:'Tomates biologiques.' },
    { name:'Oignons de Louga',         cat:'legumes',      price:450,  unit:'sac 25kg',    stock:200, sold:890, vi:2, organic:false, desc:'Oignons violets de Louga.' },
    { name:'Mangues Kent Export',      cat:'fruits',       price:2500, unit:'caisse 18kg', stock:45,  sold:180, vi:3, organic:false, desc:'Mangues Kent exportation.' },
    { name:'Arachides Décortiquées',   cat:'legumineuses', price:1800, unit:'sac 50kg',    stock:60,  sold:420, vi:1, organic:false, desc:'Arachides de bouche.' },
    { name:'Bananes Plantains',        cat:'fruits',       price:800,  unit:'régime 15kg', stock:55,  sold:265, vi:2, organic:true,  desc:'Plantains mûrs.' },
    { name:'Manioc de Kolda',          cat:'tubercules',   price:350,  unit:'sac 30kg',    stock:90,  sold:340, vi:3, organic:false, desc:'Manioc doux de qualité.' },
    { name:'Piment Frais',             cat:'epices',       price:600,  unit:'carton 5kg',  stock:25,  sold:190, vi:0, organic:true,  desc:'Piment rouge extra-fort.' },
    { name:'Patate Douce Orange',      cat:'tubercules',   price:280,  unit:'sac 20kg',    stock:110, sold:380, vi:1, organic:true,  desc:'Patate douce riche.' },
    { name:'Gombo Séché',              cat:'legumes',      price:900,  unit:'sachet 2kg',  stock:40,  sold:145, vi:3, organic:false, desc:'Gombo séché qualité.' },
    { name:'Sorgho Rouge',             cat:'cereales',     price:400,  unit:'sac 25kg',    stock:70,  sold:280, vi:2, organic:true,  desc:'Sorgho rouge traditionnel.' },
  ];

  for (const p of products) {
    const slug = p.name.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      + '-' + Date.now() + Math.floor(Math.random()*1000);

    await query(`
      INSERT INTO products
        (vendor_id, category_id, name, slug, description, price, unit, stock, is_organic, is_active, rating, review_count, sold_count, region)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10,$11,$12,$13)
      ON CONFLICT (slug) DO NOTHING;
    `, [
      vendorIds[p.vi], cats[p.cat], p.name, slug, p.desc,
      p.price, p.unit, p.stock, p.organic,
      (4.3 + Math.random() * 0.7).toFixed(1),
      Math.floor(Math.random() * 200),
      p.sold,
      vendors[p.vi].region,
    ]);
  }
  console.log('✅ Produits créés');

  console.log('\n🎉 Seed terminé !');
  console.log('────────────────────────────────');
  console.log('Admin   : admin@africamarket.sn / password123');
  console.log('Acheteur: djibril@gmail.com     / password123');
  console.log('Vendeur : ibrahima@gmail.com    / password123');
  console.log('────────────────────────────────');

  await pool.end();
}

seed().catch(err => {
  console.error('❌ Erreur seed:', err.message);
  process.exit(1);
});