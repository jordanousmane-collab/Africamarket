require('dotenv').config();
const { query, pool } = require('../src/config/db');

async function check() {
  try {
    console.log('📡 Vérification de la connexion à la base de données...');
    const nowRes = await query('SELECT NOW()');
    console.log('✅ Connected, server time:', nowRes.rows[0].now);

    const catRes = await query('SELECT COUNT(*) FROM categories');
    console.log('📂 Nombre de catégories:', catRes.rows[0].count);
  } catch (err) {
    console.error('❌ Erreur de connexion ou requête:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

check();
