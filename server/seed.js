const mongoose = require('mongoose');
require('dotenv').config();

const Warehouse = require('./models/Warehouse');
const Product = require('./models/Product');

const sampleWarehouses = [
  { name: 'Delhi Warehouse', pincode: '110001', latitude: 28.6139, longitude: 77.2090, capacity: 100 },
  { name: 'Uttar Pradesh Warehouse', pincode: '226001', latitude: 26.8467, longitude: 80.9462, capacity: 100 },
  { name: 'Maharashtra Warehouse', pincode: '400001', latitude: 19.0760, longitude: 72.8777, capacity: 100 },
  { name: 'Karnataka Warehouse', pincode: '560001', latitude: 12.9716, longitude: 77.5946, capacity: 100 },
  { name: 'Tamil Nadu Warehouse', pincode: '600001', latitude: 13.0827, longitude: 80.2707, capacity: 100 },
  { name: 'West Bengal Warehouse', pincode: '700001', latitude: 22.5726, longitude: 88.3639, capacity: 100 },
  { name: 'Rajasthan Warehouse', pincode: '302001', latitude: 26.9124, longitude: 75.7873, capacity: 100 },
  { name: 'Gujarat Warehouse', pincode: '380001', latitude: 23.0225, longitude: 72.5714, capacity: 100 },
  { name: 'Punjab Warehouse', pincode: '141001', latitude: 30.9010, longitude: 75.8573, capacity: 100 },
  { name: 'Haryana Warehouse', pincode: '122001', latitude: 28.4595, longitude: 77.0266, capacity: 100 }
];

const sampleProducts = [
  {
    name: 'Smartphone',
    category: 'Electronics',
    originalPrice: 300,
    condition: 'A',
    pincode: '110001',
    latitude: 28.6358,
    longitude: 77.2245,
  },
  {
    name: 'Running Shoes',
    category: 'Footwear',
    originalPrice: 80,
    condition: 'B',
    pincode: '110007',
    latitude: 28.7041,
    longitude: 77.1025,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected for seeding');

    await Warehouse.deleteMany({});
    await Product.deleteMany({});

    const warehouses = await Warehouse.insertMany(sampleWarehouses);
    console.log(`Inserted ${warehouses.length} warehouses.`);

    const productsToInsert = sampleProducts.map((product, index) => ({
    ...product,
    warehouse: warehouses[index % warehouses.length]._id,
    currentPrice: product.originalPrice,

    status: "listed",
    addedDate: new Date()
  }));

    const products = await Product.insertMany(productsToInsert);
    console.log(`Inserted ${products.length} products.`);

    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();
