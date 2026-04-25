const mongoose = require('mongoose');

const returnProductSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productName: { type: String, required: true },
  category: { type: String, required: true },
  condition: { type: String, enum: ['A', 'B', 'C'], required: true },
  description: { type: String },
  image: { type: String },
  pincode: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'listed'], default: 'pending' },
  estimatedPrice: { type: Number },
  adminNotes: { type: String },
  submittedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ReturnProduct', returnProductSchema);
