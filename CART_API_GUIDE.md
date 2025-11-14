# Cart Management API Documentation

## Overview

Hệ thống quản lý giỏ hàng độc lập dựa trên model CartItem riêng biệt trong database MongoDB.

## Model Structure

### CartItem Schema

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  productId: ObjectId (ref: Product),
  quantity: Number (min: 1),
  unit: String (kg, piece, box, pack, liter, ml, bottle),
  price: Number (stored for consistency),
  addedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes

- `userId` - Quick lookup by user
- `userId + productId` - Unique constraint (one product per cart per user)
- `addedAt` - Sorting by added time

## API Endpoints

### 1. Get User's Cart

```http
GET /api/cart
Authorization: Bearer <TOKEN>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "cartitem_id_1",
      "productId": {
        "_id": "product_id_1",
        "name": "Táo Fuji",
        "slug": "tao-fuji",
        "price": 50000,
        "oldPrice": 60000,
        "images": ["url1", "url2"],
        "inventory": 100
      },
      "quantity": 2,
      "unit": "kg",
      "price": 50000,
      "addedAt": "2025-11-14T10:30:00Z"
    }
  ],
  "total": 100000,
  "itemCount": 1
}
```

### 2. Add Item to Cart

```http
POST /api/cart
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "productId": "product_id_1",
  "quantity": 2,
  "unit": "kg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Thêm vào giỏ hàng thành công",
  "data": {
    "_id": "cartitem_id_1",
    "userId": "user_id_1",
    "productId": { ... },
    "quantity": 2,
    "unit": "kg",
    "price": 50000,
    "addedAt": "2025-11-14T10:30:00Z"
  }
}
```

**Error Cases:**
- Missing productId or quantity → 400
- Product not found → 404
- Insufficient inventory → 400

**Behavior:**
- If product already exists in cart → increase quantity (with inventory check)
- If product doesn't exist → create new cart item

### 3. Update Cart Item Quantity

```http
PUT /api/cart/cartitem_id_1
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "quantity": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cập nhật giỏ hàng thành công",
  "data": { ... }
}
```

### 4. Remove Item from Cart

```http
DELETE /api/cart/cartitem_id_1
Authorization: Bearer <TOKEN>
```

**Response:**
```json
{
  "success": true,
  "message": "Xóa khỏi giỏ hàng thành công"
}
```

### 5. Clear Entire Cart

```http
DELETE /api/cart
Authorization: Bearer <TOKEN>
```

**Response:**
```json
{
  "success": true,
  "message": "Xóa giỏ hàng thành công"
}
```

### 6. Check if Product is in Cart

```http
GET /api/cart/check/product_id_1
Authorization: Bearer <TOKEN>
```

**Response:**
```json
{
  "success": true,
  "inCart": true,
  "quantity": 2
}
```

### 7. Get Cart Summary

```http
GET /api/cart/summary
Authorization: Bearer <TOKEN>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "itemCount": 3,
    "subtotal": 250000,
    "shippingFee": 30000,
    "total": 280000
  }
}
```

**Shipping Fee Logic:**
- Free shipping if subtotal > 200,000 VND
- Otherwise 30,000 VND

## Creating Order from Cart

### Method 1: Using Cart (Recommended)

```http
POST /api/orders
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "useCart": true,
  "shippingAddress": {
    "street": "123 Main Street",
    "ward": "Ward 1",
    "district": "District 1",
    "city": "Ho Chi Minh City"
  },
  "paymentMethod": "cod",
  "notes": "Please deliver in the morning"
}
```

**What happens:**
1. Fetches all CartItem records for the user
2. Validates inventory for each item
3. Creates Order with items from cart
4. Updates product inventory and sold count
5. Deletes all CartItem records (clears cart)
6. Increments user's orderCount

### Method 2: Direct Items

```http
POST /api/orders
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "productId": "product_id_1",
      "quantity": 2,
      "unit": "kg"
    },
    {
      "productId": "product_id_2",
      "quantity": 1,
      "unit": "liter"
    }
  ],
  "shippingAddress": { ... },
  "paymentMethod": "cod"
}
```

## Unit Values

```
kg       - Kilogram
piece    - Single piece
box      - Box
pack     - Pack
liter    - Liter
ml       - Milliliter
bottle   - Bottle
```

## Error Handling

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "Detailed error information (development only)"
}
```

### Common Error Codes

| Scenario | Status | Message |
|----------|--------|---------|
| Not authenticated | 401 | Vui lòng đăng nhập để truy cập |
| Invalid quantity | 400 | Số lượng phải ít nhất là 1 |
| Product not found | 404 | Sản phẩm không tồn tại |
| Insufficient inventory | 400 | Sản phẩm chỉ còn X cái |
| Not authorized | 403 | Không có quyền cập nhật mục này |
| Cart item not found | 404 | Không tìm thấy mục giỏ hàng |

## Frontend Integration Examples

### React Hook Example

```javascript
// Add to cart
const addToCart = async (productId, quantity) => {
  const response = await fetch('/api/cart', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      productId,
      quantity,
      unit: 'kg'
    })
  });
  
  if (response.ok) {
    const data = await response.json();
    setCart(prev => [...prev, data.data]);
  }
};

// Get cart
const getCart = async () => {
  const response = await fetch('/api/cart', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (response.ok) {
    const data = await response.json();
    setCart(data.data);
    setTotal(data.total);
  }
};

// Checkout from cart
const checkout = async (shippingAddress, paymentMethod) => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      useCart: true,
      shippingAddress,
      paymentMethod
    })
  });
  
  if (response.ok) {
    const data = await response.json();
    // Clear cart after successful order
    setCart([]);
    setTotal(0);
  }
};
```

## Database Migrations

If upgrading from old cart system (User.cart array):

```javascript
// Migration script
async function migrateCartToCartItem() {
  const users = await User.find({ 'cart.0': { $exists: true } });
  
  for (const user of users) {
    for (const cartItem of user.cart) {
      await CartItem.create({
        userId: user._id,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        unit: 'kg',
        price: (await Product.findById(cartItem.productId)).price,
        addedAt: cartItem.addedAt
      });
    }
  }
  
  // Clear old cart data
  await User.updateMany(
    { 'cart.0': { $exists: true } },
    { $set: { cart: [] } }
  );
}
```

## Performance Considerations

1. **Indexing**: Multiple indexes ensure fast queries
   - Direct user lookup: O(1) via userId index
   - Product existence check: O(1) via unique userId+productId index
   
2. **Pagination**: Consider implementing pagination for large carts
   ```javascript
   GET /api/cart?page=1&limit=20
   ```

3. **Caching**: Consider caching cart summary on frontend to reduce API calls

## Notes

- Cart items are stored in separate collection for scalability
- CartItem.price field stores product price at time of adding (for historical accuracy)
- Cart is automatically cleared when order is created (if useCart: true)
- Inventory is checked at order time, not at add-to-cart time
- Cart items persist until user manually removes or creates order
