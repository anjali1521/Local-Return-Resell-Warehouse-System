const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  originalPrice: { type: Number, required: true },
  currentPrice: { type: Number, required: true },
  condition: { type: String, enum: ['A', 'B', 'C'], required: true },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  image: { type: String },
  addedDate: { type: Date, default: Date.now },
  pincode: { type: String },
  latitude: { type: Number },
  longitude: { type: Number }
});

module.exports = mongoose.model('Product', productSchema);