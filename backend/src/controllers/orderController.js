const { query, transaction } = require('../config/db');
const { asyncHandler, paginate, paginatedResponse, generateOrderNumber } = require('../utils/helpers');

exports.createOrder = asyncHandler(async (req, res) => {
  const { items, delivery_address, delivery_city, delivery_phone, payment_method, notes } = req.body;
  if (!items?.length) return res.status(400).json({ success: false, message: 'Panier vide' });

  const order = await transaction(async (client) => {
    let subtotal = 0;
    const enrichedItems = [];

    for (const item of items) {
      const { rows } = await client.query(
        'SELECT id, name, price, unit, stock, vendor_id FROM products WHERE id=$1 AND is_active=true',
        [item.product_id]
      );
      if (!rows.length) throw Object.assign(new Error(`Produit introuvable`), { statusCode: 404 });
      const product = rows[0];
      if (product.stock < item.quantity) {
        throw Object.assign(new Error(`Stock insuffisant pour ${product.name}`), { statusCode: 400 });
      }
      subtotal += product.price * item.quantity;
      enrichedItems.push({ ...item, product, total_price: product.price * item.quantity });
    }

    const delivery_fee = 2500;
    const total = subtotal + delivery_fee;
    const order_number = generateOrderNumber();

    const { rows: [newOrder] } = await client.query(`
      INSERT INTO orders (order_number, buyer_id, status, subtotal, delivery_fee, total,
        delivery_address, delivery_city, delivery_phone, payment_method, notes)
      VALUES ($1,$2,'en_attente',$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *
    `, [order_number, req.user.id, subtotal, delivery_fee, total,
        delivery_address, delivery_city, delivery_phone, payment_method, notes]);

    for (const item of enrichedItems) {
      await client.query(`
        INSERT INTO order_items (order_id, product_id, vendor_id, quantity, unit_price, total_price, product_name, product_unit)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      `, [newOrder.id, item.product_id, item.product.vendor_id, item.quantity,
          item.product.price, item.total_price, item.product.name, item.product.unit]);

      await client.query(
        'UPDATE products SET stock=stock-$1, sold_count=sold_count+$2 WHERE id=$3',
        [item.quantity, item.quantity, item.product_id]
      );
    }
    return newOrder;
  });

  await query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES ($1,'order','Commande confirmée',$2,$3)`,
    [req.user.id, `Votre commande ${order.order_number} a été passée`, JSON.stringify({ order_id: order.id })]
  );

  res.status(201).json({ success: true, message: 'Commande créée !', data: order });
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const countRes = await query('SELECT COUNT(*) FROM orders WHERE buyer_id=$1', [req.user.id]);
  const ordersRes = await query(`
    SELECT o.*,
      json_agg(json_build_object(
        'product_id', oi.product_id,
        'name', oi.product_name,
        'unit', oi.product_unit,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price,
        'total', oi.total_price
      )) as items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.buyer_id=$1
    GROUP BY o.id ORDER BY o.created_at DESC LIMIT $2 OFFSET $3
  `, [req.user.id, limit, offset]);
  res.json({ success: true, ...paginatedResponse(ordersRes.rows, countRes.rows[0].count, page, limit) });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const { rows } = await query(`
    SELECT o.*,
      json_agg(json_build_object(
        'product_id', oi.product_id,
        'name', oi.product_name,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price,
        'total', oi.total_price
      )) as items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.id=$1 ${!isAdmin ? 'AND o.buyer_id=$2' : ''}
    GROUP BY o.id
  `, isAdmin ? [req.params.id] : [req.params.id, req.user.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Commande introuvable' });
  res.json({ success: true, data: rows[0] });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, cancel_reason } = req.body;
  const valid = ['confirme','en_preparation','en_transit','livre','annule'];
  if (!valid.includes(status)) return res.status(400).json({ success: false, message: 'Statut invalide' });

  const extra = status === 'livre' ? ', delivered_at=NOW()' : status === 'annule' ? ', cancelled_at=NOW()' : '';
  const { rows } = await query(
    `UPDATE orders SET status=$1${extra}, updated_at=NOW() WHERE id=$2 RETURNING *`,
    [status, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'Commande introuvable' });

  await query(
    `INSERT INTO notifications (user_id, type, title, message)
     VALUES ($1,'order','Commande mise à jour',$2)`,
    [rows[0].buyer_id, `Votre commande ${rows[0].order_number} est maintenant : ${status}`]
  );

  res.json({ success: true, data: rows[0] });
});

exports.getVendorOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const countRes = await query(
    'SELECT COUNT(DISTINCT o.id) FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE oi.vendor_id=$1',
    [req.user.id]
  );
  const ordersRes = await query(`
    SELECT DISTINCT o.*,
      json_agg(json_build_object(
        'name', oi.product_name,
        'qty', oi.quantity,
        'price', oi.total_price
      )) FILTER (WHERE oi.vendor_id=$1) as my_items
    FROM orders o
    JOIN order_items oi ON oi.order_id=o.id
    WHERE oi.vendor_id=$1
    GROUP BY o.id ORDER BY o.created_at DESC LIMIT $2 OFFSET $3
  `, [req.user.id, limit, offset]);
  res.json({ success: true, ...paginatedResponse(ordersRes.rows, countRes.rows[0].count, page, limit) });
});

exports.getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, req.query.limit);
  const { status } = req.query;
  const where = status ? 'WHERE o.status=$1' : '';
  const params = status ? [status, limit, offset] : [limit, offset];
  const l = status ? '$2' : '$1';
  const o = status ? '$3' : '$2';
  const countRes = await query(`SELECT COUNT(*) FROM orders o ${where}`, status ? [status] : []);
  const ordersRes = await query(
    `SELECT o.*, u.name as buyer_name, u.email as buyer_email
     FROM orders o LEFT JOIN users u ON u.id=o.buyer_id
     ${where} ORDER BY o.created_at DESC LIMIT ${l} OFFSET ${o}`,
    params
  );
  res.json({ success: true, ...paginatedResponse(ordersRes.rows, countRes.rows[0].count, page, limit) });
});