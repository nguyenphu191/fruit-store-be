const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Vui lòng nhập tiêu đề bài blog'],
    trim: true
  },
  slug: {
    type: String,
    required: [true, 'Vui lòng nhập slug'],
    unique: true,
    lowercase: true,
    trim: true
  },
  excerpt: {
    type: String,
    required: [true, 'Vui lòng nhập tóm tắt'],
    maxlength: 500
  },
  content: {
    type: String,
    required: [true, 'Vui lòng nhập nội dung bài blog']
  },
  thumbnail: {
    type: String,
    default: 'default-blog.jpg'
  },
  author: {
    type: String,
    required: [true, 'Vui lòng nhập tác giả'],
    trim: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  authorAvatar: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: [true, 'Vui lòng chọn danh mục'],
    enum: ['Sức khỏe', 'Dinh dưỡng', 'Nấu ăn', 'Lifestyle', 'Khác'],
    default: 'Khác'
  },
  tags: [{
    type: String,
    trim: true
  }],
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPublished: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index cho tìm kiếm
blogSchema.index({ title: 'text', content: 'text' });
blogSchema.index({ slug: 1 });
blogSchema.index({ category: 1 });
blogSchema.index({ publishedAt: -1 });

module.exports = mongoose.model('Blog', blogSchema);
