const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, transaction } = require('../config/db');
const { asyncHandler } = require('../utils/helpers');

const generateTokens = (userId) => ({
  access: jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' }),
  refresh: jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' }),
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role = 'buyer', region } = req.body;
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length) {
    return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé' });
  }
  const hash = await bcrypt.hash(password, 12);
  const allowedRole = ['buyer', 'vendor'].includes(role) ? role : 'buyer';

  const result = await transaction(async (client) => {
    const { rows } = await client.query(
      'INSERT INTO users (name, email, phone, password_hash, role, region, is_active, is_verified) VALUES ($1,$2,$3,$4,$5,$6,true,false) RETURNING id, name, email, role, region',
      [name, email, phone, hash, allowedRole, region]
    );
    if (allowedRole === 'vendor') {
      await client.query(
        'INSERT INTO vendor_profiles (user_id, shop_name, region) VALUES ($1,$2,$3)',
        [rows[0].id, `Boutique de ${name}`, region]
      );
    }
    return rows[0];
  });

  const { access, refresh } = generateTokens(result.id);
  await query('UPDATE users SET refresh_token=$1 WHERE id=$2', [refresh, result.id]);

  res.status(201).json({
    success: true,
    message: 'Compte créé avec succès',
    data: { user: result, tokens: { access, refresh } }
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await query(
    'SELECT id, name, email, phone, role, password_hash, is_active, region FROM users WHERE email=$1',
    [email]
  );
  if (!rows.length) {
    return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
  }
  const user = rows[0];
  if (!user.is_active) {
    return res.status(401).json({ success: false, message: 'Compte désactivé' });
  }
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
  }
  const { access, refresh } = generateTokens(user.id);
  await query('UPDATE users SET refresh_token=$1, last_login=NOW() WHERE id=$2', [refresh, user.id]);
  const { password_hash, ...safeUser } = user;
  res.json({
    success: true,
    message: 'Connexion réussie',
    data: { user: safeUser, tokens: { access, refresh } }
  });
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(401).json({ success: false, message: 'Refresh token requis' });
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const { rows } = await query(
      'SELECT id FROM users WHERE id=$1 AND refresh_token=$2',
      [decoded.id, refreshToken]
    );
    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Token invalide' });
    }
    const { access, refresh } = generateTokens(rows[0].id);
    await query('UPDATE users SET refresh_token=$1 WHERE id=$2', [refresh, rows[0].id]);
    res.json({ success: true, data: { tokens: { access, refresh } } });
  } catch {
    return res.status(401).json({ success: false, message: 'Refresh token expiré' });
  }
});

exports.logout = asyncHandler(async (req, res) => {
  await query('UPDATE users SET refresh_token=NULL WHERE id=$1', [req.user.id]);
  res.json({ success: true, message: 'Déconnexion réussie' });
});

exports.getMe = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.region, u.address, u.avatar_url, u.is_verified, u.created_at,
     vp.shop_name, vp.rating as vendor_rating, vp.total_sales, vp.is_verified as vendor_verified
     FROM users u LEFT JOIN vendor_profiles vp ON vp.user_id = u.id WHERE u.id=$1`,
    [req.user.id]
  );
  res.json({ success: true, data: rows[0] });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, region, address } = req.body;
  const { rows } = await query(
    'UPDATE users SET name=$1, phone=$2, region=$3, address=$4 WHERE id=$5 RETURNING id, name, email, phone, role, region',
    [name, phone, region, address, req.user.id]
  );
  res.json({ success: true, data: rows[0] });
});