const router = require('express').Router();
const { createOrder, getMyOrders, getOrder, updateOrderStatus, getVendorOrders, getAllOrders } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/',            protect, createOrder);
router.get('/mine',        protect, getMyOrders);
router.get('/vendor',      protect, authorize('vendor'), getVendorOrders);
router.get('/:id',         protect, getOrder);
router.put('/:id/status',  protect, authorize('admin','vendor'), updateOrderStatus);
router.get('/',            protect, authorize('admin'), getAllOrders);

module.exports = router;
