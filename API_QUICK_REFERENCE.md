# API Quick Reference Guide

## Base URL
```
http://localhost:5000
```

## Swagger Documentation
```
GET http://localhost:5000/api/docs
```

## Authentication

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "john_doe",
  "fullName": "John Doe"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <TOKEN>
```

---

## Cart

### List Cart Items
```http
GET /api/cart
Authorization: Bearer <TOKEN>
```

### Add Item to Cart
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

### Update Cart Item Quantity
```http
PUT /api/cart/cartitem_id
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "quantity": 3
}
```

### Remove Item from Cart
```http
DELETE /api/cart/cartitem_id
Authorization: Bearer <TOKEN>
```

### Clear Entire Cart
```http
DELETE /api/cart
Authorization: Bearer <TOKEN>
```

### Get Cart Summary
```http
GET /api/cart/summary
Authorization: Bearer <TOKEN>

Response:
{
  "itemCount": 2,
  "subtotal": 100000,
  "shippingFee": 30000,
  "total": 130000
}
```

### Check if Product in Cart
```http
GET /api/cart/check/product_id
Authorization: Bearer <TOKEN>
```

---

## Products

### List All Products
```http
GET /api/products?page=1&limit=10&category=fruit
```

### Create Product (Admin)
```http
POST /api/products
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "name": "Apple",
  "slug": "apple",
  "description": "Fresh apples",
  "price": 50000,
  "category": "fruit",
  "inventory": 100
}
```

### Get Product by ID
```http
GET /api/products/123
```

### Update Product (Admin)
```http
PUT /api/products/123
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "price": 55000,
  "inventory": 90
}
```

### Delete Product (Admin)
```http
DELETE /api/products/123
Authorization: Bearer <TOKEN>
```

---

## Orders

### List User Orders
```http
GET /api/orders?page=1&status=pending
Authorization: Bearer <TOKEN>
```

### Create Order
```http
POST /api/orders
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "productId": "123",
      "quantity": 2,
      "unit": "kg"
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Ho Chi Minh"
  },
  "paymentMethod": "cod"
}
```

### Get Order Details
```http
GET /api/orders/456
Authorization: Bearer <TOKEN>
```

### Update Order Status (Admin)
```http
PUT /api/orders/456/status
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "status": "processing",
  "note": "Processing your order"
}
```

### Cancel Order
```http
PUT /api/orders/456/cancel
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "reason": "Changed my mind"
}
```

### Get All Orders (Admin)
```http
GET /api/orders/admin/all?page=1&status=pending
Authorization: Bearer <TOKEN>
```

---

## Blogs

### List Blogs
```http
GET /api/blogs?page=1&search=health&category=health
```

### Create Blog (Admin)
```http
POST /api/blogs
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "title": "Health Benefits of Apples",
  "slug": "health-benefits-apples",
  "excerpt": "Learn about apple benefits",
  "content": "Full content here...",
  "category": "health",
  "tags": ["health", "nutrition"],
  "thumbnail": "url-to-image"
}
```

### Get Blog by ID/Slug
```http
GET /api/blogs/123
GET /api/blogs/health-benefits-apples
```

### Get Blogs by Category
```http
GET /api/blogs/category/health
```

### Update Blog (Admin)
```http
PUT /api/blogs/123
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

### Delete Blog (Admin)
```http
DELETE /api/blogs/123
Authorization: Bearer <TOKEN>
```

### Like Blog
```http
POST /api/blogs/123/like
Authorization: Bearer <TOKEN>
```

---

## Comments

### Get Blog Comments
```http
GET /api/comments/blog/123?page=1&limit=10
```

### Create Comment
```http
POST /api/comments/blog/123
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "comment": "Great article!",
  "rating": 5
}
```

### Update Comment
```http
PUT /api/comments/456
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "comment": "Updated comment",
  "rating": 4
}
```

### Delete Comment
```http
DELETE /api/comments/456
Authorization: Bearer <TOKEN>
```

### Like Comment
```http
POST /api/comments/456/like
Authorization: Bearer <TOKEN>
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (not authenticated) |
| 403 | Forbidden (not authorized) |
| 404 | Not Found |
| 500 | Server Error |

## Response Format

### Success
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Enum Values

### User Roles
- `user` - Regular user
- `admin` - Administrator
- `wholesaler` - Wholesale customer

### Account Status
- `active` - Active account
- `banned` - Banned account

### Product Category
- `fruit` - Fruits
- `juice` - Juices

### Order Status
- `pending` - Pending
- `processing` - Processing
- `shipping` - Shipping
- `delivered` - Delivered
- `cancelled` - Cancelled

### Payment Method
- `cod` - Cash on Delivery
- `bank` - Bank Transfer
- `ewallet` - E-Wallet

### Payment Status
- `unpaid` - Unpaid
- `paid` - Paid
- `failed` - Failed

### Blog Category
- `health` - Health
- `nutrition` - Nutrition
- `cooking` - Cooking
- `lifestyle` - Lifestyle
- `other` - Other
