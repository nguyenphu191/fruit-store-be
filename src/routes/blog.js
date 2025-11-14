const express = require('express');
const router = express.Router();
const {
  getAllBlogs,
  getBlogBySlug,
  getBlogsByCategory,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLikeBlog
} = require('../controllers/blogController');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * /api/blogs:
 *   get:
 *     summary: Get all blogs
 *     description: Retrieve all published blogs with pagination and search
 *     tags:
 *       - Blogs
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blogs retrieved successfully
 *   post:
 *     summary: Create a new blog
 *     description: Create a new blog (admin only)
 *     tags:
 *       - Blogs
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               slug:
 *                 type: string
 *               excerpt:
 *                 type: string
 *               content:
 *                 type: string
 *               category:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               thumbnail:
 *                 type: string
 *     responses:
 *       201:
 *         description: Blog created successfully
 *       403:
 *         description: Not authorized
 */
router.get('/', getAllBlogs);
router.post('/', protect, createBlog);

/**
 * @swagger
 * /api/blogs/category/{category}:
 *   get:
 *     summary: Get blogs by category
 *     description: Retrieve blogs filtered by category
 *     tags:
 *       - Blogs
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blogs retrieved successfully
 */
router.get('/category/:category', getBlogsByCategory);

/**
 * @swagger
 * /api/blogs/{idOrSlug}:
 *   get:
 *     summary: Get blog by ID or slug
 *     description: Retrieve a single blog
 *     tags:
 *       - Blogs
 *     parameters:
 *       - in: path
 *         name: idOrSlug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blog retrieved successfully
 *       404:
 *         description: Blog not found
 *   put:
 *     summary: Update a blog
 *     description: Update a blog (admin only)
 *     tags:
 *       - Blogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idOrSlug
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Blog updated successfully
 *       403:
 *         description: Not authorized
 *   delete:
 *     summary: Delete a blog
 *     description: Delete a blog (admin only)
 *     tags:
 *       - Blogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idOrSlug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blog deleted successfully
 *       403:
 *         description: Not authorized
 */
router.get('/:idOrSlug', getBlogBySlug);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);

/**
 * @swagger
 * /api/blogs/{id}/like:
 *   post:
 *     summary: Toggle like on blog
 *     description: Like or unlike a blog
 *     tags:
 *       - Blogs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Like toggled successfully
 *       401:
 *         description: Not authenticated
 */
router.post('/:id/like', protect, toggleLikeBlog);

module.exports = router;
