const { query } = require('../config/db');
const { asyncHandler, paginate, paginatedResponse } = require('../utils/helpers');

exports.getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query.page, 20);
  const countRes = await query('SELECT COUNT(*) FROM notifications WHERE user_id=$1', [req.user.id]);
  const dataRes  = await query(
    'SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
    [req.user.id, limit, offset]
  );
  const unread = await query(
    'SELECT COUNT(*) FROM notifications WHERE user_id=$1 AND is_read=false',
    [req.user.id]
  );
  res.json({
    success: true,
    unread_count: parseInt(unread.rows[0].count),
    ...paginatedResponse(dataRes.rows, countRes.rows[0].count, page, limit)
  });
});

exports.markAsRead = asyncHandler(async (req, res) => {
  await query(
    'UPDATE notifications SET is_read=true, read_at=NOW() WHERE id=$1 AND user_id=$2',
    [req.params.id, req.user.id]
  );
  res.json({ success: true, message: 'Notification lue' });
});

exports.markAllAsRead = asyncHandler(async (req, res) => {
  const { rows } = await query(
    'UPDATE notifications SET is_read=true, read_at=NOW() WHERE user_id=$1 AND is_read=false RETURNING id',
    [req.user.id]
  );
  res.json({ success: true, message: `${rows.length} notifications lues` });
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  await query('DELETE FROM notifications WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ success: true, message: 'Notification supprimée' });
});