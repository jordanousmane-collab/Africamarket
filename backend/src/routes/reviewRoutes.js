const router = require('express').Router();
const { query } = require('../config/db');
const { asyncHandler } = require('../utils/helpers');
const { protect, authorize } = require('../middleware/auth');

router.get('/product/:id', asyncHandler(async (req, res) => {
  const { rows } = await query(`
    SELECT r.*, u.name as user_name FROM reviews r
    LEFT JOIN users u ON u.id=r.user_id
    WHERE r.product_id=$1 ORDER BY r.created_at DESC LIMIT 20
  `, [req.params.id]);
  const stats = await query('SELECT AVG(rating) as avg, COUNT(*) as total FROM reviews WHERE product_id=$1', [req.params.id]);
  res.json({ success: true, data: rows, stats: stats.rows[0] });
}));

router.post('/', protect, authorize('buyer'), asyncHandler(async (req, res) => {
  const { product_id, order_id, rating, comment } = req.body;
  const { rows } = await query(`
    INSERT INTO reviews (product_id, user_id, order_id, rating, comment, is_verified)
    VALUES ($1,$2,$3,$4,$5,true)
    ON CONFLICT (product_id, user_id, order_id) DO UPDATE SET rating=$4, comment=$5
    RETURNING *
  `, [product_id, req.user.id, order_id, rating, comment]);
  await query(`
    UPDATE products SET
      rating=(SELECT AVG(rating) FROM reviews WHERE product_id=$1),
      review_count=(SELECT COUNT(*) FROM reviews WHERE product_id=$1)
    WHERE id=$1
  `, [product_id]);
  res.status(201).json({ success: true, data: rows[0] });
}));

module.exports = router;