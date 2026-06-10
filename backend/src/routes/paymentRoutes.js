const router = require('express').Router();
const { initPayment, cinetpayNotify, getPaymentHistory } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/init',    protect, initPayment);
router.post('/notify',  cinetpayNotify);
router.get('/history',  protect, getPaymentHistory);

module.exports = router;
