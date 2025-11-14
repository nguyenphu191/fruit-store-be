# Fruit Store Backend - Complete Setup Guide

## Overview

Backend API for the Fruit Store E-commerce platform with MongoDB database, Express.js server, and comprehensive Swagger/OpenAPI documentation.

## ✅ Fixed Issues

### 1. **Order Routes Error - FIXED**
**Problem:** TypeError: argument handler must be a function
- **Cause:** Routes importing function names that didn't match controller exports
- **Solution:** Updated order.js routes to import correct function names (getUserOrders instead of getMyOrders, added updateOrderStatus and getAllOrders)

### 2. **Mongoose Warnings - FIXED**
**Problem:** 
- `isNew` is a reserved schema pathname warning
- Duplicate schema index on `{"slug":1}`

**Solution:**
- Renamed `isNew` field to `isNewProduct` in Product model
- Added `suppressReservedKeysWarning: true` to schema options
- Removed duplicate slug index definition (kept unique constraint on field declaration)

## 📦 New Dependencies Added

```bash
npm install swagger-ui-express swagger-jsdoc
```

**Packages:**
- `swagger-ui-express@5.0.0` - UI for Swagger/OpenAPI documentation
- `swagger-jsdoc@6.2.8` - Converts JSDoc comments to OpenAPI spec

## 🏗️ Project Structure

```
src/
├── config/
│   ├── database.js
│   └── swagger.js          # NEW: OpenAPI/Swagger configuration
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   ├── orderController.js   # FIXED & UPDATED
│   ├── blogController.js
│   ├── commentController.js
│   └── userController.js
├── middleware/
│   ├── auth.js
│   └── adminAuth.js
├── models/
│   ├── User.js             # UPDATED
│   ├── Product.js          # FIXED: isNew → isNewProduct
│   ├── Order.js            # UPDATED
│   ├── Blog.js
│   └── Comment.js
├── routes/
│   ├── auth.js             # NEW: Swagger docs added
│   ├── product.js          # NEW: Swagger docs added
│   ├── order.js            # FIXED & NEW: Swagger docs added
│   ├── blog.js             # NEW: Complete implementation with Swagger
│   ├── comment.js          # NEW: Complete implementation with Swagger
│   ├── user.js
│   └── admin.js
└── app.js                  # UPDATED: Added Swagger middleware & blog/comment routes
```

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login and get JWT token
- `GET /me` - Get current user profile (requires auth)

### Product Routes (`/api/products`)
- `GET /` - Get all products with pagination
- `POST /` - Create product (admin only)
- `GET /featured` - Get featured products
- `GET /category/:category` - Get products by category
- `GET /:id` - Get product by ID
- `PUT /:id` - Update product (admin only)
- `DELETE /:id` - Delete product (admin only)

### Order Routes (`/api/orders`)
- `GET /` - Get user's orders
- `POST /` - Create new order
- `GET /admin/all` - Get all orders (admin only)
- `GET /:id` - Get order by ID
- `PUT /:id/status` - Update order status (admin only)
- `PUT /:id/cancel` - Cancel order

### Blog Routes (`/api/blogs`)
- `GET /` - Get all blogs with pagination & search
- `POST /` - Create blog (admin only)
- `GET /category/:category` - Get blogs by category
- `GET /:idOrSlug` - Get blog by ID or slug
- `PUT /:id` - Update blog (admin only)
- `DELETE /:id` - Delete blog (admin only)
- `POST /:id/like` - Toggle like on blog (auth required)

### Comment Routes (`/api/comments`)
- `GET /blog/:blogId` - Get blog comments with pagination
- `POST /blog/:blogId` - Create comment (auth required)
- `PUT /:id` - Update comment (owner/admin)
- `DELETE /:id` - Delete comment (owner/admin)
- `POST /:id/like` - Toggle like on comment (auth required)

## 🔐 Authentication

All protected routes require Bearer token in Authorization header:

```
Authorization: Bearer <JWT_TOKEN>
```

### Required Environment Variables

```env
JWT_SECRET=your_jwt_secret_key
MONGODB_URI=mongodb://localhost:27017/fruitstore
NODE_ENV=development
PORT=5000
```

## 📚 Swagger/OpenAPI Documentation

### Access Swagger UI

```
http://localhost:5000/api/docs
```

### Get OpenAPI JSON Spec

```
http://localhost:5000/api/docs/json
```

### Features

✅ **Full Endpoint Documentation**
- Request/response schemas
- Parameter descriptions
- Authentication requirements
- Status codes and error responses

✅ **Interactive Testing**
- Try-it-out functionality in Swagger UI
- Automatic request formatting
- Response preview with pretty JSON

✅ **Schema Definitions**
- User schema with all fields
- Product schema with pricing and inventory
- Order schema with items and timeline
- Blog schema with categories and tags
- Comment schema with likes and replies
- Error schema for standardized responses

✅ **Security Definitions**
- Bearer token authentication
- Scope-based access control documentation

## 🛠️ Development

### Start Server

```bash
npm start
```

Server runs on http://localhost:5000

### Features

- ✅ CORS enabled for frontend integration
- ✅ JSON body parsing middleware
- ✅ JWT-based authentication
- ✅ Role-based access control (user/admin/wholesaler)
- ✅ MongoDB connection with Mongoose
- ✅ Comprehensive error handling
- ✅ Swagger/OpenAPI documentation
- ✅ RESTful API design
- ✅ Request validation

## 📊 Database Models

### User Model
Fields: username, email, password (hashed), fullName, avatar, phoneNumber, birthDate, address components, role, accountStatus, orderCount, memberSince, lastLogin, cart[], wishlist[]

### Product Model
Fields: name, slug (unique), description, price, oldPrice, category, images[], units[], inventory, sold, reviews[], isNewProduct, isFeatured, rating, ratingCount

### Order Model
Fields: userId, items[], total, status (enum), paymentMethod, paymentStatus, isWholesale, shippingAddress, timeline[], notes, trackingNumber, estimatedDelivery

### Blog Model
Fields: title, slug (unique), excerpt, content, thumbnail, author, authorId, category, tags[], views, likes, likedBy[], isPublished, publishedAt

### Comment Model
Fields: blogId, userId, comment, rating (0-5), likes, likedBy[], replies[], isApproved

## 🧪 Testing Swagger

1. Open http://localhost:5000/api/docs in browser
2. Click "Authorize" button and enter JWT token
3. Use "Try it out" button on any endpoint
4. Send requests and view responses

## 🚀 Next Steps

1. **Frontend Integration**
   - Update frontend API calls to use real endpoints
   - Implement JWT token handling
   - Add error handling and user feedback

2. **Admin Routes**
   - Implement remaining admin endpoints
   - Add admin-specific validation

3. **User Routes**
   - Get user profile
   - Update user information
   - Manage cart and wishlist

4. **Testing**
   - Unit tests for controllers
   - Integration tests for endpoints
   - API load testing

5. **Deployment**
   - Setup production database
   - Configure environment variables
   - Deploy to production server

## 📝 Notes

- All sensitive data (passwords) are hashed with bcryptjs
- JWT tokens expire based on configured lifetime
- Admin-only routes are protected with role-based middleware
- Pagination is available on list endpoints
- Search functionality available on products and blogs
- Error responses are standardized JSON format

## Support

For issues or questions about the API:
1. Check Swagger documentation at `/api/docs`
2. Review error messages in response
3. Check server logs for detailed errors
4. Verify MongoDB connection
5. Ensure all environment variables are set correctly
