const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  toggleUserActive,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrderStatus,
  getStats
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');

// Tất cả routes đều cần đăng nhập và là admin
router.use(protect);
router.use(adminOnly);

// Thống kê
router.get('/stats', getStats);

// Quản lý người dùng
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-active', toggleUserActive);

// Quản lý sản phẩm
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Quản lý đơn hàng
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router;