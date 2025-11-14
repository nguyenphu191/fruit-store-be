const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userName: {
        type: String,
        required: true,
        trim: true
    },
    userAvatar: {
        type: String,
        default: ''
    },
    rating: {
        type: Number,
        required: [true, 'Vui lòng nhập đánh giá'],
        min: 0,
        max: 5
    },
    comment: {
        type: String,
        required: [true, 'Vui lòng nhập bình luận'],
        trim: true,
        maxlength: 1000
    },
}, {
    timestamps: true
});