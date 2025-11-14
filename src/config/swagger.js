const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fruit Store API',
      version: '1.0.0',
      description: 'API Documentation for Fruit Store E-commerce Platform',
      contact: {
        name: 'Fruit Store Team',
        email: 'support@fruitstore.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server'
      },
      {
        url: 'https://api.fruitstore.com',
        description: 'Production Server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            username: {
              type: 'string',
              description: 'Username'
            },
            email: {
              type: 'string',
              description: 'User email'
            },
            fullName: {
              type: 'string',
              description: 'Full name'
            },
            avatar: {
              type: 'string',
              description: 'Avatar URL'
            },
            phoneNumber: {
              type: 'string',
              description: 'Phone number'
            },
            role: {
              type: 'string',
              enum: ['user', 'admin', 'wholesaler'],
              description: 'User role'
            },
            accountStatus: {
              type: 'string',
              enum: ['active', 'banned'],
              description: 'Account status'
            },
            orderCount: {
              type: 'number',
              description: 'Total orders count'
            }
          }
        },
        Product: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Product ID'
            },
            name: {
              type: 'string',
              description: 'Product name'
            },
            slug: {
              type: 'string',
              description: 'URL-friendly product identifier'
            },
            description: {
              type: 'string',
              description: 'Product description'
            },
            price: {
              type: 'number',
              description: 'Current price'
            },
            oldPrice: {
              type: 'number',
              description: 'Original price (for discounts)'
            },
            category: {
              type: 'string',
              enum: ['fruit', 'juice'],
              description: 'Product category'
            },
            inventory: {
              type: 'number',
              description: 'Stock quantity'
            },
            sold: {
              type: 'number',
              description: 'Number sold'
            },
            rating: {
              type: 'number',
              description: 'Average rating'
            },
            isFeatured: {
              type: 'boolean',
              description: 'Is featured product'
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Order ID'
            },
            userId: {
              type: 'string',
              description: 'User ID'
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string' },
                  name: { type: 'string' },
                  price: { type: 'number' },
                  quantity: { type: 'number' },
                  unit: { type: 'string' }
                }
              },
              description: 'Order items'
            },
            total: {
              type: 'number',
              description: 'Total amount'
            },
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'shipping', 'delivered', 'cancelled'],
              description: 'Order status'
            },
            paymentMethod: {
              type: 'string',
              enum: ['cod', 'bank', 'ewallet'],
              description: 'Payment method'
            },
            paymentStatus: {
              type: 'string',
              enum: ['unpaid', 'paid', 'failed'],
              description: 'Payment status'
            }
          }
        },
        Blog: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Blog ID'
            },
            title: {
              type: 'string',
              description: 'Blog title'
            },
            slug: {
              type: 'string',
              description: 'URL-friendly identifier'
            },
            excerpt: {
              type: 'string',
              description: 'Short excerpt'
            },
            content: {
              type: 'string',
              description: 'Full content'
            },
            author: {
              type: 'string',
              description: 'Author name'
            },
            category: {
              type: 'string',
              description: 'Blog category'
            },
            views: {
              type: 'number',
              description: 'View count'
            },
            likes: {
              type: 'number',
              description: 'Like count'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message'
            },
            error: {
              type: 'string',
              description: 'Detailed error information'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
