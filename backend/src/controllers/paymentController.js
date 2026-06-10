const { query } = require('../config/db');
const { asyncHandler } = require('../utils/helpers');

exports.initPayment = asyncHandler(async (req, res) => {
  const { order_id } = req.body;
  const { rows } = await query('SELECT * FROM orders WHERE id=$1 AND buyer_id=$2', [order_id, req.user.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Commande introuvable' });
  const order = rows[0];
  const transaction_id = `TXN-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;

  await query(`
    INSERT INTO payments (order_id, transaction_id, amount, currency, method, status)
    VALUES ($1,$2,$3,'XOF',$4,'en_attente')
  `, [order_id, transaction_id, order.total, order.payment_method]);

  res.json({
    success: true,
    data: {
      transaction_id,
      payment_url: `https://checkout.cinetpay.com/payment?transaction_id=${transaction_id}`,
    }
  });
});

exports.cinetpayNotify = asyncHandler(async (req, res) => {
  const { cpm_trans_id, cpm_result, cpm_trans_status, cpm_amount } = req.body;
  const paymentRes = await query('SELECT * FROM payments WHERE transaction_id=$1', [cpm_trans_id]);
  if (!paymentRes.rows.length) return res.status(404).json({ success: false });
  const payment = paymentRes.rows[0];
  const isSuccess = cpm_result === '00' && cpm_trans_status === 'ACCEPTED';
  const newStatus = isSuccess ? 'paye' : 'echoue';

  await query(
    'UPDATE payments SET status=$1, gateway_response=$2, paid_at=$3 WHERE transaction_id=$4',
    [newStatus, JSON.stringify(req.body), isSuccess ? new Date() : null, cpm_trans_id]
  );

  if (isSuccess) {
    await query(
      `UPDATE orders SET payment_status='paye', status='confirme', paid_at=NOW() WHERE id=$1`,
      [payment.order_id]
    );
    const orderRes = await query('SELECT buyer_id, order_number FROM orders WHERE id=$1', [payment.order_id]);
    await query(
      `INSERT INTO notifications (user_id, type, title, message) VALUES ($1,'payment','Paiement confirmé',$2)`,
      [orderRes.rows[0].buyer_id, `Paiement de ${cpm_amount} FCFA confirmé`]
    );
  }
  res.json({ success: true });
});

exports.getPaymentHistory = asyncHandler(async (req, res) => {
  const { rows } = await query(`
    SELECT p.*, o.order_number FROM payments p
    JOIN orders o ON o.id = p.order_id
    WHERE o.buyer_id=$1 ORDER BY p.created_at DESC LIMIT 20
  `, [req.user.id]);
  res.json({ success: true, data: rows });
});