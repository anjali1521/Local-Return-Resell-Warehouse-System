const ReturnProduct = require('../models/ReturnProduct');
const Product = require('../models/Product');

// Customer submits a return/sell product
exports.submitReturn = async (req, res) => {
  const { productName, category, condition, description, pincode, latitude, longitude } = req.body;
  const image = req.file ? req.file.path : null;
  try {
    const returnProduct = new ReturnProduct({
      customer: req.user.id,
      productName,
      category,
      condition,
      description,
      image,
      pincode,
      latitude,
      longitude
    });
    await returnProduct.save();
    res.json(returnProduct);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin views all return requests
exports.getReturnRequests = async (req, res) => {
  try {
    const returns = await ReturnProduct.find().populate('customer');
    res.json(returns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin estimates price and approves/rejects
exports.updateReturnRequest = async (req, res) => {
  const { status, estimatedPrice, adminNotes } = req.body;

  try {
    const returnProduct = await ReturnProduct.findById(req.params.id);

    if (!returnProduct) {
      return res.status(404).json({ message: "Return not found" });
    }

    // update basic fields
    returnProduct.status = status;
    returnProduct.estimatedPrice = estimatedPrice;
    returnProduct.adminNotes = adminNotes;

    await returnProduct.save();

    // 🔥 IF APPROVED → CREATE PRODUCT
    const Warehouse = require('../models/Warehouse');
const { getDistance } = require('geolib');

if (status === 'listed' && returnProduct) {

  // 🔥 FIND NEAREST WAREHOUSE
  const warehouses = await Warehouse.find();
  let nearest = null;
  let minDist = Infinity;

  warehouses.forEach(w => {
    if (w.currentStock < w.capacity) {
      const dist = getDistance(
        { latitude: parseFloat(returnProduct.latitude), longitude: parseFloat(returnProduct.longitude) },
        { latitude: w.latitude, longitude: w.longitude }
      );

      if (dist < minDist) {
        minDist = dist;
        nearest = w;
      }
    }
  });

  if (!nearest) {
    return res.status(400).json({ message: 'No warehouse available' });
  }

  // ✅ CREATE PRODUCT
  const product = new Product({
    name: returnProduct.productName,
    category: returnProduct.category,
    originalPrice: estimatedPrice,
    currentPrice: estimatedPrice,
    condition: returnProduct.condition,
    image: returnProduct.image,
    pincode: returnProduct.pincode,
    latitude: returnProduct.latitude,
    longitude: returnProduct.longitude,
    warehouse: nearest._id,

    // 🔥 IMPORTANT
    status: "listed",
    addedDate: new Date()
  });

  await product.save();

  // update warehouse
  nearest.currentStock += 1;
  await nearest.save();
}

    res.json(returnProduct);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Producer views return requests forwarded by admin
exports.getProducerReturns = async (req, res) => {
  try {
    const returns = await ReturnProduct.find({ status: 'approved' }).populate('customer');
    res.json(returns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Customer views their return requests
exports.getCustomerReturns = async (req, res) => {
  try {
    const returns = await ReturnProduct.find({ customer: req.user.id });
    res.json(returns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
