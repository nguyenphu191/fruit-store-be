const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderItems: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    image: { type: String }
  }],
  shippingAddress: {
    street: { type: String, required: true },
    ward: { type: String, required: true },
    district: { type: String, required: true },
    city: { type: String, required: true },
    phone: { type: String, required: true }
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['balance', 'cod'],
    default: 'cod'
  },
  paymentStatus: {
    type: String,
    enum: ['chua-thanh-toan', 'da-thanh-toan'],
    default: 'chua-thanh-toan'
  },
  orderStatus: {
    type: String,
    enum: ['cho-xac-nhan', 'da-xac-nhan', 'dang-giao', 'da-giao', 'da-huy'],
    default: 'cho-xac-nhan'
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  shippingFee: {
    type: Number,
    default: 0,
    min: 0
  },
  note: {
    type: String,
    default: ''
  },
  paidAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  cancelReason: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);