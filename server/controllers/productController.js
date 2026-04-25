const Product = require('../models/Product');
const Warehouse = require('../models/Warehouse');
const { getDistance } = require('geolib');

// ✅ GET ALL PRODUCTS (for browse page)
exports.getProducts = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    // 🔥 FIX: show both old + new products
    let products = await Product.find({
      $or: [
        { status: "listed" },
        { status: { $exists: false } }
      ]
    }).populate('warehouse');

    // ✅ Sort by distance (if location given)
    if (latitude && longitude) {
      products = products
        .map(p => ({
          ...p.toObject(),
          distance: getDistance(
            { latitude: parseFloat(latitude), longitude: parseFloat(longitude) },
            { latitude: p.latitude, longitude: p.longitude }
          )
        }))
        .sort((a, b) => a.distance - b.distance);
    }

    // ✅ Dynamic pricing=Condition discount+ 🚚 Shipping cost (KEY FEATURE)+ Time decay
    products = products.map(p => {
  let distance = 0;

  if (latitude && longitude) {
    distance = getDistance(
      { latitude: parseFloat(latitude), longitude: parseFloat(longitude) },
      { latitude: p.latitude, longitude: p.longitude }
    ) / 1000; // km
  }

  // Condition discount
  let discount = 0;
  if (p.condition === 'B') discount += 10;
  if (p.condition === 'C') discount += 20;

  // Time decay
  const days = Math.floor((Date.now() - new Date(p.addedDate)) / (1000 * 60 * 60 * 24));
  discount += days * 2;

  let basePrice = p.originalPrice * (1 - discount / 100);
  basePrice = Math.max(basePrice, p.originalPrice * 0.1);

  // 🚚 Shipping cost (KEY FEATURE)
  const shippingCost = distance * 5;

  return {
    ...p.toObject(),
    distance,
    shippingCost,
    finalPrice: Math.round(basePrice + shippingCost)
  };
  });
    res.json(products);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ GET SINGLE PRODUCT
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('warehouse');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ CREATE PRODUCT (Admin + Auto from Returns)
exports.createProduct = async (req, res) => {
  const { name, category, originalPrice, condition, pincode, latitude, longitude } = req.body;
  const image = req.file ? req.file.path : null;

  try {
    // 🔍 Find nearest warehouse
    const warehouses = await Warehouse.find();

   let nearest = null;
   let minDist = Infinity;

   warehouses.forEach(w => {
  const dist = getDistance(
    { latitude: parseFloat(latitude), longitude: parseFloat(longitude) },
    { latitude: w.latitude, longitude: w.longitude }
  );

  if (dist < minDist && w.currentStock < w.capacity) {
    minDist = dist;
    nearest = w;
  }
  });

    if (!nearest) {
      return res.status(400).json({ message: 'No available warehouse' });
    }

    // ✅ CREATE PRODUCT
    const product = new Product({
      name,
      category,
      originalPrice,
      currentPrice: originalPrice,
      condition,
      warehouse: nearest._id,
      image,
      pincode,
      latitude,
      longitude,

      // 🔥 IMPORTANT FIXES
      warehouse: nearest._id,
      status: "listed",
      addedDate: new Date()
    });

    await product.save();

    // ✅ update warehouse stock
    nearest.currentStock += 1;
    await nearest.save();

    res.json(product);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ GET MY PRODUCTS (optional)
exports.getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id }).populate('warehouse');
    res.json(products);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ✅ DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // update warehouse stock
    const warehouse = await Warehouse.findById(product.warehouse);
    if (warehouse) {
      warehouse.currentStock -= 1;
      await warehouse.save();
    }

    res.json({ message: 'Product deleted' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};