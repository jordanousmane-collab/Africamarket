const { query } = require('../config/db');
const { asyncHandler, paginate, paginatedResponse, slugify } = require('../utils/helpers');

exports.getCategories = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const countRes = await query('SELECT COUNT(*) FROM categories WHERE is_active=true');
  const rows = (await query('SELECT * FROM categories WHERE is_active=true ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset])).rows;
  res.json({ success: true, ...paginatedResponse(rows, countRes.rows[0].count, page, limit) });
});

exports.getCategory = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM categories WHERE id=$1 AND is_active=true', [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Catégorie introuvable' });
  res.json({ success: true, data: rows[0] });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Nom requis' });
  const slug = slugify(name);
  const { rows } = await query('INSERT INTO categories (name, slug, description, is_active) VALUES ($1,$2,$3,true) RETURNING *', [name, slug, description]);
  res.status(201).json({ success: true, data: rows[0] });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const { name, description, is_active } = req.body;
  const slug = name ? slugify(name) : undefined;
  const { rows } = await query(
    `UPDATE categories SET name=COALESCE($1,name), slug=COALESCE($2,slug), description=COALESCE($3,description), is_active=COALESCE($4,is_active), updated_at=NOW() WHERE id=$5 RETURNING *`,
    [name, slug, description, is_active, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'Catégorie introuvable' });
  res.json({ success: true, data: rows[0] });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const { rows } = await query('UPDATE categories SET is_active=false, updated_at=NOW() WHERE id=$1 RETURNING *', [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Catégorie introuvable' });
  res.json({ success: true, message: 'Catégorie supprimée' });
});
