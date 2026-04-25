const express = require('express');
const router = express.Router();
const { getOrders, getUserOrders, createOrder, updateOrderStatus } = require('../controllers/orderController');
const auth = require('../middleware/auth');

router.get('/', auth, getOrders);
router.get('/user', auth, getUserOrders);
router.post('/', auth, createOrder);
router.put('/:id/status', auth, updateOrderStatus);

module.exports = router;