const mongoose = require('mongoose');

const productOrderedSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: { type: Number, required: true },
  size: { type: String, default: null },
  subtotal: { type: Number, required: true }
}, { _id: false });

const shippingSchema = new mongoose.Schema({
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  street: { type: String, default: '' },
  city: { type: String, default: '' },
  region: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  country: { type: String, default: '' }
}, { _id: false });

const paymentSchema = new mongoose.Schema({
  cardLast4: { type: String, default: '' },
  expiry: { type: String, default: '' }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productsOrdered: [productOrderedSchema],
  totalPrice: { type: Number, required: true },
  shipping: { type: shippingSchema, default: null },
  payment: { type: paymentSchema, default: null },
  deliveryMethod: { type: String, default: 'standard' },
  orderedOn: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' },
  adminNotes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);