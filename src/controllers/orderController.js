const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, note } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Giỏ hàng trống'
      });
    }

    // Tính tổng tiền và kiểm tra tồn kho
    let totalPrice = 0;
    const processedItems = [];

    for (let item of orderItems) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Không tìm thấy sản phẩm ${item.name}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${product.name} không đủ số lượng`
        });
      }

      const finalPrice = product.price - (product.price * product.discount / 100);
      totalPrice += finalPrice * item.quantity;

      processedItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: finalPrice,
        image: product.image
      });
    }

    // Tính phí ship (có thể custom logic)
    const shippingFee = totalPrice > 200000 ? 0 : 30000;
    totalPrice += shippingFee;

    // Nếu thanh toán bằng số dư
    if (paymentMethod === 'balance') {
      const user = await User.findById(req.user._id);
      
      if (user.balance < totalPrice) {
        return res.status(400).json({
          success: false,
          message: 'Số dư không đủ để thanh toán'
        });
      }

      // Trừ tiền và cập nhật trạng thái thanh toán
      user.balance -= totalPrice;
      await user.save();
    }

    // Tạo đơn hàng
    const order = await Order.create({
      user: req.user._id,
      orderItems: processedItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'balance' ? 'da-thanh-toan' : 'chua-thanh-toan',
      totalPrice,
      shippingFee,
      note,
      paidAt: paymentMethod === 'balance' ? Date.now() : undefined
    });

    // Cập nhật tồn kho và số lượng đã bán
    for (let item of processedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, sold: item.quantity }
      });
    }

    // Xóa giỏ hàng
    await User.findByIdAndUpdate(req.user._id, { cart: [] });

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo đơn hàng',
      error: error.message
    });
  }
};

// @desc    Lấy đơn hàng của user
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('orderItems.product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};

// @desc    Lấy chi tiết đơn hàng
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('orderItems.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Chỉ cho phép user xem đơn hàng của mình hoặc admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem đơn hàng này'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin đơn hàng',
      error: error.message
    });
  }
};

// @desc    Hủy đơn hàng
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Chỉ cho phép user hủy đơn hàng của mình
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đơn hàng này'
      });
    }

    // Chỉ có thể hủy đơn chưa xác nhận
    if (order.orderStatus !== 'cho-xac-nhan') {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đơn hàng đã được xác nhận'
      });
    }

    order.orderStatus = 'da-huy';
    order.cancelledAt = Date.now();
    order.cancelReason = req.body.reason || 'Người dùng hủy đơn';

    // Hoàn tiền nếu đã thanh toán
    if (order.paymentStatus === 'da-thanh-toan') {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { balance: order.totalPrice }
      });
    }

    // Hoàn lại tồn kho
    for (let item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity }
      });
    }

    await order.save();

    res.json({
      success: true,
      message: 'Hủy đơn hàng thành công',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi hủy đơn hàng',
      error: error.message
    });
  }
};