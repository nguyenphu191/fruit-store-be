const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  checkInCart,
  getCartSummary
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

// Tất cả routes cần đăng nhập
router.use(protect);

/**
 * @swagger
 * /api/cart:
 *   get:
 *     summary: Get user's shopping cart
 *     description: Retrieve all items in the user's shopping cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       productId:
 *                         type: object
 *                       quantity:
 *                         type: number
 *                       unit:
 *                         type: string
 *                       price:
 *                         type: number
 *                       addedAt:
 *                         type: string
 *                         format: date-time
 *                 total:
 *                   type: number
 *                 itemCount:
 *                   type: number
 *       401:
 *         description: Not authenticated
 *   post:
 *     summary: Add item to cart
 *     description: Add a product to the shopping cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product ID
 *               quantity:
 *                 type: number
 *                 description: Quantity to add
 *               unit:
 *                 type: string
 *                 enum: [kg, piece, box, pack, liter, ml, bottle]
 *                 description: Unit of measurement
 *     responses:
 *       201:
 *         description: Item added to cart successfully
 *       400:
 *         description: Invalid input or insufficient inventory
 *       404:
 *         description: Product not found
 *   delete:
 *     summary: Clear entire cart
 *     description: Remove all items from the shopping cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared successfully
 */
router.get('/', getCart);
router.post('/', addToCart);
router.delete('/', clearCart);

/**
 * @swagger
 * /api/cart/summary:
 *   get:
 *     summary: Get cart summary
 *     description: Get cart totals including subtotal, shipping fee, and total
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     itemCount:
 *                       type: number
 *                     subtotal:
 *                       type: number
 *                     shippingFee:
 *                       type: number
 *                     total:
 *                       type: number
 */
router.get('/summary', getCartSummary);

/**
 * @swagger
 * /api/cart/check/{productId}:
 *   get:
 *     summary: Check if product is in cart
 *     description: Check if a product exists in the user's cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Check result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 inCart:
 *                   type: boolean
 *                 quantity:
 *                   type: number
 */
router.get('/check/:productId', checkInCart);

/**
 * @swagger
 * /api/cart/{id}:
 *   put:
 *     summary: Update cart item quantity
 *     description: Update the quantity of an item in the cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Cart item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Cart item updated successfully
 *       400:
 *         description: Invalid quantity or insufficient inventory
 *       403:
 *         description: Not authorized to update this item
 *       404:
 *         description: Cart item not found
 *   delete:
 *     summary: Remove item from cart
 *     description: Remove a specific item from the shopping cart
 *     tags:
 *       - Cart
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Cart item ID
 *     responses:
 *       200:
 *         description: Item removed from cart successfully
 *       403:
 *         description: Not authorized to remove this item
 *       404:
 *         description: Cart item not found
 */
router.put('/:id', updateCartItem);
router.delete('/:id', removeFromCart);

module.exports = router;
