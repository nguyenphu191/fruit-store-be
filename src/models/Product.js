const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Vui lòng nhập tên sản phẩm'],
    trim: true
  },
  slug: {
    type: String,
    required: [true, 'Vui lòng nhập slug'],
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Vui lòng nhập mô tả sản phẩm']
  },
  price: {
    type: Number,
    required: [true, 'Vui lòng nhập giá sản phẩm'],
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  category: {
    type: String,
    required: [true, 'Vui lòng chọn danh mục']
  },
  images: [{
    type: String,
    default: null
  }],
  units: [{
    type: String,
    default: 'kg'
  }],
  inventory: {
    type: Number,
    required: [true, 'Vui lòng nhập số lượng tồn kho'],
    min: 0,
    default: 0
  },
  sold: {
    type: Number,
    default: 0,
    min: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  ratingCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  suppressReservedKeysWarning: true
});

// Index cho tìm kiếm
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ categoryId: 1 });
productSchema.index({ price: 1 });

// Virtual field cho giá sau khi giảm
productSchema.virtual('finalPrice').get(function() {
  if (this.oldPrice) {
    return this.price;
  }
  return this.price;
});

// Đảm bảo virtuals được include khi convert sang JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);