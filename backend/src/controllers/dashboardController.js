const { query } = require('../config/db');
const { asyncHandler } = require('../utils/helpers');

exports.getAdminDashboard = asyncHandler(async (req, res) => {
  const [revenue, orders, users, products, recentOrders, topProducts, topVendors] = await Promise.all([
    query("SELECT COALESCE(SUM(total),0) as total FROM orders WHERE payment_status='paye'"),
    query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status='en_attente') as pending, COUNT(*) FILTER (WHERE status='livre') as delivered FROM orders"),
    query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE role='vendor') as vendors, COUNT(*) FILTER (WHERE role='buyer') as buyers FROM users"),
    query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE stock < 20) as low_stock FROM products WHERE is_active=true"),
    query("SELECT o.id, o.order_number, o.total, o.status, o.created_at, u.name as buyer_name FROM orders o LEFT JOIN users u ON u.id=o.buyer_id ORDER BY o.created_at DESC LIMIT 10"),
    query("SELECT p.id, p.name, p.sold_count, p.price, p.rating, u.name as vendor_name FROM products p LEFT JOIN users u ON u.id=p.vendor_id WHERE p.is_active=true ORDER BY p.sold_count DESC LIMIT 5"),
    query("SELECT u.name, vp.total_revenue, vp.total_sales, vp.rating, vp.region FROM vendor_profiles vp LEFT JOIN users u ON u.id=vp.user_id ORDER BY vp.total_revenue DESC LIMIT 5"),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        revenue: parseInt(revenue.rows[0].total),
        orders: orders.rows[0],
        users: users.rows[0],
        products: products.rows[0],
      },
      recentOrders: recentOrders.rows,
      topProducts: topProducts.rows,
      topVendors: topVendors.rows,
    }
  });
});

exports.getVendorDashboard = asyncHandler(async (req, res) => {
  const vid = req.user.id;
  const [revenue, orders, products, reviews, recentOrders, stockAlerts] = await Promise.all([
    query("SELECT COALESCE(SUM(o.total),0) as total FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE oi.vendor_id=$1 AND o.payment_status='paye'", [vid]),
    query("SELECT COUNT(DISTINCT o.id) as total, COUNT(DISTINCT o.id) FILTER (WHERE o.status='en_attente') as pending FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE oi.vendor_id=$1", [vid]),
    query("SELECT COUNT(*) as total, SUM(sold_count) as total_sold FROM products WHERE vendor_id=$1 AND is_active=true", [vid]),
    query("SELECT AVG(r.rating) as avg_rating, COUNT(*) as total FROM reviews r JOIN products p ON p.id=r.product_id WHERE p.vendor_id=$1", [vid]),
    query("SELECT DISTINCT o.id, o.order_number, o.total, o.status, o.created_at FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE oi.vendor_id=$1 ORDER BY o.created_at DESC LIMIT 10", [vid]),
    query("SELECT id, name, stock FROM products WHERE vendor_id=$1 AND stock < 20 AND is_active=true ORDER BY stock ASC", [vid]),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        revenue: parseInt(revenue.rows[0].total),
        orders: orders.rows[0],
        products: products.rows[0],
        rating: parseFloat(reviews.rows[0].avg_rating || 0).toFixed(1),
        review_count: parseInt(reviews.rows[0].total),
      },
      recentOrders: recentOrders.rows,
      stockAlerts: stockAlerts.rows,
    }
  });
});

exports.getBuyerDashboard = asyncHandler(async (req, res) => {
  const uid = req.user.id;
  const [orders, spending, wishlist] = await Promise.all([
    query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status='livre') as delivered FROM orders WHERE buyer_id=$1", [uid]),
    query("SELECT COALESCE(SUM(total),0) as total FROM orders WHERE buyer_id=$1 AND payment_status='paye'", [uid]),
    query("SELECT COUNT(*) as total FROM wishlist WHERE user_id=$1", [uid]),
  ]);
  res.json({
    success: true,
    data: {
      orders: orders.rows[0],
      spending: parseInt(spending.rows[0].total),
      wishlist: parseInt(wishlist.rows[0].total),
    }
  });
});