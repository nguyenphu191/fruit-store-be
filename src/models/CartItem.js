const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID là bắt buộc']
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product ID là bắt buộc']
  },
  quantity: {
    type: Number,
    required: [true, 'Số lượng là bắt buộc'],
    min: [1, 'Số lượng phải ít nhất là 1'],
    default: 1
  },
  unit: {
    type: String,
    default: 'kg',
    enum: ['kg', 'piece', 'box', 'pack', 'liter', 'ml', 'bottle']
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index để tìm kiếm nhanh theo userId
cartItemSchema.index({ userId: 1 });

// Index để tìm kiếm nhanh theo userId và productId
cartItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Index để sắp xếp theo thời gian
cartItemSchema.index({ addedAt: -1 });

module.exports = mongoose.model('CartItem', cartItemSchema);
