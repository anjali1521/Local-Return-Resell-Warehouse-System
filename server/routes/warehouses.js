const express = require('express');
const router = express.Router();
const { getWarehouses, getWarehouse, createWarehouse, updateWarehouse, deleteWarehouse } = require('../controllers/warehouseController');
const auth = require('../middleware/auth');

router.get('/', getWarehouses);
router.get('/:id', getWarehouse);
router.post('/', auth, createWarehouse);
router.put('/:id', auth, updateWarehouse);
router.delete('/:id', auth, deleteWarehouse);

module.exports = router;