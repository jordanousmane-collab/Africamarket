const router = require('express').Router();
const { getAdminDashboard, getVendorDashboard, getBuyerDashboard } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/admin',  protect, authorize('admin'),  getAdminDashboard);
router.get('/vendor', protect, authorize('vendor'), getVendorDashboard);
router.get('/buyer',  protect, authorize('buyer'),  getBuyerDashboard);

module.exports = router;