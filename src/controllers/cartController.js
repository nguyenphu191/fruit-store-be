const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

// @desc    Lấy giỏ hàng của user
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    const cartItems = await CartItem.find({ userId: req.user.id })
      .populate('productId', 'name slug price oldPrice images inventory')
      .sort({ addedAt: -1 });

    // Tính tổng tiền
    let total = 0;
    cartItems.forEach(item => {
      total += (item.price || item.productId.price) * item.quantity;
    });

    res.json({
      success: true,
      data: cartItems,
      total,
      itemCount: cartItems.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Thêm sản phẩm vào giỏ hàng
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, unit } = req.body;

    // Validate input
    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID và số lượng là bắt buộc'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng phải ít nhất là 1'
      });
    }

    // Check product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Sản phẩm không tồn tại'
      });
    }

    // Check inventory
    if (product.inventory < quantity) {
      return res.status(400).json({
        success: false,
        message: `Sản phẩm chỉ còn ${product.inventory} cái`
      });
    }

    // Check if product already in cart
    let cartItem = await CartItem.findOne({
      userId: req.user.id,
      productId
    });

    if (cartItem) {
      // Update quantity
      cartItem.quantity += quantity;
      if (cartItem.quantity > product.inventory) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm chỉ còn ${product.inventory} cái`
        });
      }
    } else {
      // Create new cart item
      cartItem = new CartItem({
        userId: req.user.id,
        productId,
        quantity,
        unit: unit || (product.units && product.units[0]) || 'kg',
        price: product.price
      });
    }

    await cartItem.save();

    // Populate product info
    await cartItem.populate('productId', 'name slug price oldPrice images inventory');

    res.status(201).json({
      success: true,
      message: 'Thêm vào giỏ hàng thành công',
      data: cartItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi thêm vào giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Cập nhật số lượng sản phẩm trong giỏ
// @route   PUT /api/cart/:id
// @access  Private
exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng phải ít nhất là 1'
      });
    }

    let cartItem = await CartItem.findById(req.params.id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy mục giỏ hàng'
      });
    }

    // Check user owns this item
    if (cartItem.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền cập nhật mục này'
      });
    }

    // Check inventory
    const product = await Product.findById(cartItem.productId);
    if (product.inventory < quantity) {
      return res.status(400).json({
        success: false,
        message: `Sản phẩm chỉ còn ${product.inventory} cái`
      });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    await cartItem.populate('productId', 'name slug price oldPrice images inventory');

    res.json({
      success: true,
      message: 'Cập nhật giỏ hàng thành công',
      data: cartItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Xóa sản phẩm khỏi giỏ hàng
// @route   DELETE /api/cart/:id
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const cartItem = await CartItem.findById(req.params.id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy mục giỏ hàng'
      });
    }

    // Check user owns this item
    if (cartItem.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền xóa mục này'
      });
    }

    await CartItem.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Xóa khỏi giỏ hàng thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa khỏi giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Xóa toàn bộ giỏ hàng
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    await CartItem.deleteMany({ userId: req.user.id });

    res.json({
      success: true,
      message: 'Xóa giỏ hàng thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Kiểm tra sản phẩm có trong giỏ không
// @route   GET /api/cart/check/:productId
// @access  Private
exports.checkInCart = async (req, res) => {
  try {
    const cartItem = await CartItem.findOne({
      userId: req.user.id,
      productId: req.params.productId
    });

    res.json({
      success: true,
      inCart: !!cartItem,
      quantity: cartItem ? cartItem.quantity : 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi kiểm tra giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Lấy tổng tiền giỏ hàng
// @route   GET /api/cart/summary
// @access  Private
exports.getCartSummary = async (req, res) => {
  try {
    const cartItems = await CartItem.find({ userId: req.user.id })
      .populate('productId', 'price');

    let subtotal = 0;
    cartItems.forEach(item => {
      subtotal += (item.price || item.productId.price) * item.quantity;
    });

    // Tính phí ship (có thể custom)
    const shippingFee = subtotal > 200000 ? 0 : 30000;
    const total = subtotal + shippingFee;

    res.json({
      success: true,
      data: {
        itemCount: cartItems.length,
        subtotal,
        shippingFee,
        total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy tổng tiền',
      error: error.message
    });
  }
};
