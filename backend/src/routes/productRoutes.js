const router = require('express').Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts, updateStock } = require('../controllers/productController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.get('/',           optionalAuth, getProducts);
router.get('/mine',       protect, authorize('vendor'), getMyProducts);
router.get('/:id',        optionalAuth, getProduct);
router.post('/',          protect, authorize('vendor','admin'), createProduct);
router.put('/:id',        protect, authorize('vendor','admin'), updateProduct);
router.patch('/:id/stock',protect, authorize('vendor','admin'), updateStock);
router.delete('/:id',     protect, authorize('vendor','admin'), deleteProduct);

module.exports = router;