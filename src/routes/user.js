const express = require('express');
const router = express.Router();
const {
  updateProfile,
  deposit,
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// Tất cả routes đều cần đăng nhập
router.use(protect);

// Profile
router.put('/profile', updateProfile);

// Nạp tiền
router.post('/deposit', deposit);

// Giỏ hàng
router.route('/cart')
  .get(getCart)
  .post(addToCart)
  .delete(clearCart);

router.route('/cart/:productId')
  .put(updateCartItem)
  .delete(removeFromCart);

module.exports = router;