const router = require('express').Router();
const { getCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',           getCategories);
router.get('/:id',        getCategory);
router.post('/',          protect, authorize('admin','vendor'), createCategory);
router.put('/:id',        protect, authorize('admin','vendor'), updateCategory);
router.delete('/:id',     protect, authorize('admin'), deleteCategory);

module.exports = router;
