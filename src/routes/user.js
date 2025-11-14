const express = require('express');
const router = express.Router();
const {
  updateProfile,
  deposit,
  getAllUsers,
  getUserById,
  deleteUser,
  updateUserRole,
  updateUserStatus
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

// Tất cả routes đều cần đăng nhập
router.use(protect);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Cập nhật thông tin cá nhân
 *     description: Cập nhật thông tin cá nhân của người dùng đã đăng nhập
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               country:
 *                 type: string
 *             example:
 *               fullName: "Nguyễn Văn A"
 *               phone: "0912345678"
 *               address: "123 Đường ABC, TP HCM"
 *               country: "Vietnam"
 *     responses:
 *       200:
 *         description: Thông tin cá nhân được cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       401:
 *         description: Chưa xác thực
 *       400:
 *         description: Yêu cầu không hợp lệ
 *       500:
 *         description: Lỗi máy chủ
 */
router.put('/profile', updateProfile);

/**
 * @swagger
 * /api/users/deposit:
 *   post:
 *     summary: Nạp tiền vào tài khoản
 *     description: Nạp tiền vào ví của người dùng
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Số tiền nạp (VND)
 *               paymentMethod:
 *                 type: string
 *                 enum: ['bank_transfer', 'card', 'wallet']
 *             example:
 *               amount: 500000
 *               paymentMethod: "bank_transfer"
 *     responses:
 *       200:
 *         description: Nạp tiền thành công
 *       400:
 *         description: Số tiền không hợp lệ
 *       401:
 *         description: Chưa xác thực
 *       500:
 *         description: Lỗi máy chủ
 */
router.post('/deposit', deposit);

// Admin only routes
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Lấy danh sách tất cả người dùng
 *     description: Chỉ admin có thể lấy danh sách tất cả người dùng (có phân trang)
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Số trang (mặc định 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Số item mỗi trang (mặc định 10)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo username hoặc email
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: ['user', 'admin', 'wholesaler']
 *         description: Lọc theo vai trò
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: ['active', 'banned']
 *         description: Lọc theo trạng thái
 *     responses:
 *       200:
 *         description: Danh sách người dùng
 *       401:
 *         description: Chưa xác thực
 *       403:
 *         description: Không có quyền truy cập
 *       500:
 *         description: Lỗi máy chủ
 */
router.get('/', admin, getAllUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Lấy thông tin chi tiết người dùng
 *     description: Admin lấy thông tin chi tiết của một người dùng
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của người dùng
 *     responses:
 *       200:
 *         description: Thông tin chi tiết người dùng
 *       404:
 *         description: Người dùng không tồn tại
 *       403:
 *         description: Không có quyền truy cập
 *       500:
 *         description: Lỗi máy chủ
 */
router.get('/:id', admin, getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Xóa người dùng
 *     description: Admin xóa một người dùng khỏi hệ thống
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của người dùng
 *     responses:
 *       200:
 *         description: Xóa người dùng thành công
 *       404:
 *         description: Người dùng không tồn tại
 *       403:
 *         description: Không có quyền truy cập
 *       500:
 *         description: Lỗi máy chủ
 */
router.delete('/:id', admin, deleteUser);

/**
 * @swagger
 * /api/users/{id}/role:
 *   put:
 *     summary: Cập nhật vai trò người dùng
 *     description: Admin cập nhật vai trò (user, wholesaler, admin) cho một người dùng
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của người dùng
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: ['user', 'admin', 'wholesaler']
 *             example:
 *               role: "wholesaler"
 *     responses:
 *       200:
 *         description: Cập nhật vai trò thành công
 *       400:
 *         description: Vai trò không hợp lệ
 *       404:
 *         description: Người dùng không tồn tại
 *       403:
 *         description: Không có quyền truy cập
 *       500:
 *         description: Lỗi máy chủ
 */
router.put('/:id/role', admin, updateUserRole);

/**
 * @swagger
 * /api/users/{id}/status:
 *   put:
 *     summary: Cập nhật trạng thái tài khoản
 *     description: Admin cập nhật trạng thái (active/banned) của tài khoản người dùng
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của người dùng
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accountStatus
 *             properties:
 *               accountStatus:
 *                 type: string
 *                 enum: ['active', 'banned']
 *               reason:
 *                 type: string
 *             example:
 *               accountStatus: "banned"
 *               reason: "Vi phạm điều khoản dịch vụ"
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái thành công
 *       400:
 *         description: Trạng thái không hợp lệ
 *       404:
 *         description: Người dùng không tồn tại
 *       403:
 *         description: Không có quyền truy cập
 *       500:
 *         description: Lỗi máy chủ
 */
router.put('/:id/status', admin, updateUserStatus);

module.exports = router;