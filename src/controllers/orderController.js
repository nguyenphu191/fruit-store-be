const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const CartItem = require('../models/CartItem');

// @desc    Lấy tất cả đơn hàng của user
// @route   GET /api/orders
// @access  Private
exports.getUserOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { userId: req.user.id };

    if (req.query.status) {
      query.status = req.query.status;
    }

    const orders = await Order.find(query)
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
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
      .populate('items.productId');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Kiểm tra quyền (user là người tạo hoặc admin)
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền xem đơn hàng này'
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

// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, useCart, shippingAddress, paymentMethod, isWholesale, notes } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: 'Địa chỉ giao hàng là bắt buộc'
      });
    }

    let orderItems = [];
    let total = 0;

    // Lấy items từ giỏ hàng nếu useCart = true
    if (useCart) {
      const cartItems = await CartItem.find({ userId: req.user.id })
        .populate('productId');

      if (cartItems.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Giỏ hàng trống'
        });
      }

      // Validate tồn kho và tính tổng
      for (const cartItem of cartItems) {
        const product = cartItem.productId;

        if (!product) {
          return res.status(404).json({
            success: false,
            message: 'Sản phẩm không tồn tại'
          });
        }

        if (product.inventory < cartItem.quantity) {
          return res.status(400).json({
            success: false,
            message: `Sản phẩm "${product.name}" không có đủ tồn kho (chỉ còn ${product.inventory})`
          });
        }

        const itemTotal = product.price * cartItem.quantity;
        total += itemTotal;

        orderItems.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: cartItem.quantity,
          unit: cartItem.unit || (product.units && product.units[0]) || 'kg'
        });
      }
    } else {
      // Lấy items từ request body
      if (!items || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Đơn hàng phải có ít nhất 1 sản phẩm'
        });
      }

      // Tính tổng tiền
      for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          return res.status(404).json({
            success: false,
            message: `Sản phẩm ${item.productId} không tồn tại`
          });
        }

        // Kiểm tra tồn kho
        if (product.inventory < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Sản phẩm "${product.name}" không có đủ tồn kho (chỉ còn ${product.inventory})`
          });
        }

        const itemTotal = product.price * item.quantity;
        total += itemTotal;

        orderItems.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          unit: item.unit || (product.units && product.units[0]) || 'kg'
        });
      }
    }

    const paymentStatus = paymentMethod === 'cod' ? 'unpaid' : 'unpaid';

    const order = new Order({
      userId: req.user.id,
      items: orderItems,
      total,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      isWholesale: isWholesale || false,
      notes,
      timeline: [{
        status: 'pending',
        timestamp: new Date(),
        note: 'Đơn hàng vừa được tạo'
      }]
    });

    await order.save();

    // Cập nhật tồn kho
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { inventory: -item.quantity, sold: item.quantity }
      });
    }

    // Xóa giỏ hàng nếu sử dụng
    if (useCart) {
      await CartItem.deleteMany({ userId: req.user.id });
    }

    // Cập nhật order count của user
    await User.findByIdAndUpdate(req.user.id, { 
      $inc: { orderCount: 1 } 
    });

    res.status(201).json({
      success: true,
      message: 'Tạo đơn hàng thành công',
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

// @desc    Cập nhật trạng thái đơn hàng
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    // Các status hợp lệ
    const validStatuses = ['pending', 'processing', 'shipping', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Chỉ admin mới được phép cập nhật trạng thái
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Chỉ quản trị viên mới có thể cập nhật trạng thái đơn hàng'
      });
    }

    order.status = status;
    order.timeline.push({
      status,
      timestamp: new Date(),
      note: note || `Cập nhật trạng thái thành ${status}`
    });

    await order.save();

    res.json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật trạng thái đơn hàng',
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

    // Chỉ user tạo đơn hoặc admin mới được hủy
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đơn hàng này'
      });
    }

    // Chỉ có thể hủy đơn chưa giao
    if (['delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đơn hàng đã hoàn tất'
      });
    }

    // Hoàn lại tồn kho
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { inventory: item.quantity, sold: -item.quantity }
      });
    }

    order.status = 'cancelled';
    order.timeline.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: req.body.reason || 'Người dùng hủy đơn'
    });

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

// @desc    Lấy tất cả đơn hàng (admin)
// @route   GET /api/orders/admin/all
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Chỉ admin mới được phép
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Chỉ quản trị viên mới có thể xem tất cả đơn hàng'
      });
    }

    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }

    const orders = await Order.find(query)
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};