const router = require('express').Router();
const { query } = require('../config/db');
const { asyncHandler, paginate, paginatedResponse } = require('../utils/helpers');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const countRes = await query('SELECT COUNT(*) FROM users');
  const dataRes  = await query(
    'SELECT id, name, email, phone, role, region, is_active, is_verified, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  res.json({ success: true, ...paginatedResponse(dataRes.rows, countRes.rows[0].count, page, limit) });
}));

router.patch('/:id/toggle', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const { rows } = await query(
    'UPDATE users SET is_active = NOT is_active WHERE id=$1 RETURNING id, name, is_active',
    [req.params.id]
  );
  res.json({ success: true, data: rows[0] });
}));

router.get('/vendors', asyncHandler(async (req, res) => {
  const { rows } = await query(`
    SELECT u.id, u.name, u.region, vp.shop_name, vp.rating, vp.total_sales, vp.is_verified, vp.created_at,
      (SELECT COUNT(*) FROM products p WHERE p.vendor_id=u.id AND p.is_active=true) as product_count
    FROM users u JOIN vendor_profiles vp ON vp.user_id=u.id
    WHERE u.is_active=true ORDER BY vp.rating DESC LIMIT 20
  `);
  res.json({ success: true, data: rows });
}));

module.exports = router;