const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts } = require('../controllers/productController');
const auth = require('../middleware/auth');

const upload = multer({ dest: 'uploads/' });

router.get('/', getProducts);
router.get('/my-products', auth, getMyProducts);
router.get('/:id', getProduct);
router.post('/', auth, upload.single('image'), createProduct);
router.put('/:id', auth, updateProduct);
router.delete('/:id', auth, deleteProduct);

module.exports = router;