const { query } = require('../config/db');
const { asyncHandler, paginate, paginatedResponse, slugify } = require('../utils/helpers');

const BASE_SELECT = `
  SELECT p.*,
    c.name as category_name, c.slug as category_slug, c.icon as category_icon,
    u.name as vendor_name, u.region as vendor_region,
    vp.shop_name, vp.rating as vendor_rating, vp.is_verified as vendor_verified
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN users u ON u.id = p.vendor_id
  LEFT JOIN vendor_profiles vp ON vp.user_id = p.vendor_id
`;

exports.getProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const { category, region, min_price, max_price, organic, search, sort = 'popular' } = req.query;

  let conditions = ['p.is_active = true'];
  let params = [];
  let i = 1;

  if (category)  { conditions.push(`c.slug = $${i++}`);           params.push(category); }
  if (region)    { conditions.push(`p.region ILIKE $${i++}`);     params.push(`%${region}%`); }
  if (min_price) { conditions.push(`p.price >= $${i++}`);         params.push(min_price); }
  if (max_price) { conditions.push(`p.price <= $${i++}`);         params.push(max_price); }
  if (organic === 'true') { conditions.push('p.is_organic = true'); }
  if (search)    {
    conditions.push(`p.name ILIKE $${i++}`);
    params.push(`%${search}%`);
  }

  const WHERE = `WHERE ${conditions.join(' AND ')}`;
  const ORDER = {
    price_asc:  'p.price ASC',
    price_desc: 'p.price DESC',
    rating:     'p.rating DESC',
    newest:     'p.created_at DESC',
    popular:    'p.sold_count DESC',
  }[sort] || 'p.sold_count DESC';

  const countRes = await query(
    `SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id=p.category_id ${WHERE}`,
    params
  );
  const dataRes = await query(
    `${BASE_SELECT} ${WHERE} ORDER BY ${ORDER} LIMIT $${i} OFFSET $${i+1}`,
    [...params, limit, offset]
  );

  res.json({ success: true, ...paginatedResponse(dataRes.rows, countRes.rows[0].count, page, limit) });
});

exports.getProduct = asyncHandler(async (req, res) => {
  const { rows } = await query(`${BASE_SELECT} WHERE p.id::text=$1 OR p.slug=$1`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Produit introuvable' });
  res.json({ success: true, data: rows[0] });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, unit, stock, category_id, region, is_organic, images } = req.body;
  const slug = slugify(name) + '-' + Date.now();
  const { rows } = await query(`
    INSERT INTO products (vendor_id, category_id, name, slug, description, price, unit, stock, region, is_organic, images, is_active)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true) RETURNING *
  `, [req.user.id, category_id, name, slug, description, price, unit, stock, region, is_organic||false, images||[]]);
  res.status(201).json({ success: true, message: 'Produit publié !', data: rows[0] });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT vendor_id FROM products WHERE id=$1', [id]);
  if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Produit introuvable' });
  if (req.user.role !== 'admin' && existing.rows[0].vendor_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Non autorisé' });
  }
  const { name, description, price, unit, stock, category_id, region, is_organic } = req.body;
  const { rows } = await query(`
    UPDATE products SET name=$1, description=$2, price=$3, unit=$4, stock=$5,
    category_id=$6, region=$7, is_organic=$8, updated_at=NOW() WHERE id=$9 RETURNING *
  `, [name, description, price, unit, stock, category_id, region, is_organic, id]);
  res.json({ success: true, data: rows[0] });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const existing = await query('SELECT vendor_id FROM products WHERE id=$1', [req.params.id]);
  if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Produit introuvable' });
  if (req.user.role !== 'admin' && existing.rows[0].vendor_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Non autorisé' });
  }
  await query('UPDATE products SET is_active=false WHERE id=$1', [req.params.id]);
  res.json({ success: true, message: 'Produit supprimé' });
});

exports.getMyProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const countRes = await query('SELECT COUNT(*) FROM products WHERE vendor_id=$1', [req.user.id]);
  const dataRes  = await query(`${BASE_SELECT} WHERE p.vendor_id=$1 ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`, [req.user.id, limit, offset]);
  res.json({ success: true, ...paginatedResponse(dataRes.rows, countRes.rows[0].count, page, limit) });
});

exports.updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const { rows } = await query(
    'UPDATE products SET stock=$1 WHERE id=$2 AND vendor_id=$3 RETURNING id, name, stock',
    [stock, req.params.id, req.user.id]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'Produit introuvable' });
  res.json({ success: true, data: rows[0] });
});