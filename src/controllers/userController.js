const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Cập nhật thông tin cá nhân
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;

    await user.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật thông tin',
      error: error.message
    });
  }
};

// @desc    Nạp tiền vào tài khoản
// @route   POST /api/users/deposit
// @access  Private
exports.deposit = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Số tiền nạp phải lớn hơn 0'
      });
    }

    const user = await User.findById(req.user._id);
    user.balance += amount;
    await user.save();

    res.json({
      success: true,
      message: `Nạp tiền thành công ${amount.toLocaleString('vi-VN')} VNĐ`,
      data: {
        balance: user.balance
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi nạp tiền',
      error: error.message
    });
  }
};

// @desc    Thêm sản phẩm vào giỏ hàng
// @route   POST /api/users/cart
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng sản phẩm không đủ'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Kiểm tra sản phẩm đã có trong giỏ hàng chưa
    const cartItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (cartItemIndex > -1) {
      // Cập nhật số lượng nếu đã có
      user.cart[cartItemIndex].quantity += quantity;
    } else {
      // Thêm mới nếu chưa có
      user.cart.push({ product: productId, quantity });
    }

    await user.save();
    await user.populate('cart.product');

    res.json({
      success: true,
      message: 'Thêm vào giỏ hàng thành công',
      data: user.cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi thêm vào giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Xem giỏ hàng
// @route   GET /api/users/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    
    res.json({
      success: true,
      data: user.cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Cập nhật số lượng sản phẩm trong giỏ
// @route   PUT /api/users/cart/:productId
// @access  Private
exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng phải lớn hơn 0'
      });
    }

    const user = await User.findById(req.user._id);
    const cartItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (cartItemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm trong giỏ hàng'
      });
    }

    user.cart[cartItemIndex].quantity = quantity;
    await user.save();
    await user.populate('cart.product');

    res.json({
      success: true,
      message: 'Cập nhật giỏ hàng thành công',
      data: user.cart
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
// @route   DELETE /api/users/cart/:productId
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(
      item => item.product.toString() !== productId
    );

    await user.save();
    await user.populate('cart.product');

    res.json({
      success: true,
      message: 'Xóa sản phẩm khỏi giỏ hàng thành công',
      data: user.cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa sản phẩm khỏi giỏ hàng',
      error: error.message
    });
  }
};

// @desc    Xóa toàn bộ giỏ hàng
// @route   DELETE /api/users/cart
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();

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