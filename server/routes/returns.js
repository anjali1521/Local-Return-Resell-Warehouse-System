console.log("✅ returns.js loaded");
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { submitReturn, getReturnRequests, updateReturnRequest, getProducerReturns, getCustomerReturns } = require('../controllers/returnController');
const auth = require('../middleware/auth');

const upload = multer({ dest: 'uploads/' });

router.post('/', auth, upload.single('image'), submitReturn);
router.get('/admin/all', getReturnRequests);
router.get('/customer/my', (req, res) => {
  res.send("Customer route working ✅");
});
router.get('/producer/approved', getProducerReturns);
router.put('/:id', auth, updateReturnRequest);

module.exports = router;
