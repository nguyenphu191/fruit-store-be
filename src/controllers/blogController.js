const Blog = require('../models/Blog');
const Comment = require('../models/Comment');

// @desc    Lấy tất cả blog
// @route   GET /api/blogs
// @access  Public
exports.getAllBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const query = { isActive: true, isPublished: true };

    if (req.query.category) {
      query.category = req.query.category;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { content: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const blogs = await Blog.find(query)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Blog.countDocuments(query);

    res.json({
      success: true,
      data: blogs,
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
      message: 'Lỗi lấy danh sách blog',
      error: error.message
    });
  }
};

// @desc    Lấy blog theo slug
// @route   GET /api/blogs/slug/:slug
// @access  Public
exports.getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isActive: true });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    // Tăng view count
    blog.views += 1;
    await blog.save();

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin blog',
      error: error.message
    });
  }
};

// @desc    Lấy blog theo category
// @route   GET /api/blogs/category/:category
// @access  Public
exports.getBlogsByCategory = async (req, res) => {
  try {
    const blogs = await Blog.find({ 
      category: req.params.category, 
      isActive: true,
      isPublished: true 
    })
    .sort({ publishedAt: -1 })
    .limit(10);

    res.json({
      success: true,
      data: blogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy blog theo danh mục',
      error: error.message
    });
  }
};

// @desc    Lấy chi tiết blog
// @route   GET /api/blogs/:id
// @access  Public
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin blog',
      error: error.message
    });
  }
};

// @desc    Tạo blog mới (Admin)
// @route   POST /api/blogs
// @access  Private (Admin)
exports.createBlog = async (req, res) => {
  try {
    const { title, slug, excerpt, content, thumbnail, author, category, tags } = req.body;

    const existingBlog = await Blog.findOne({ slug });
    if (existingBlog) {
      return res.status(400).json({
        success: false,
        message: 'Slug blog đã tồn tại'
      });
    }

    const blog = new Blog({
      title,
      slug,
      excerpt,
      content,
      thumbnail,
      author,
      category,
      tags: tags || [],
      publishedAt: new Date(),
      views: 0,
      likes: 0
    });

    await blog.save();

    res.status(201).json({
      success: true,
      message: 'Tạo bài blog thành công',
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo bài blog',
      error: error.message
    });
  }
};

// @desc    Cập nhật blog (Admin)
// @route   PUT /api/blogs/:id
// @access  Private (Admin)
exports.updateBlog = async (req, res) => {
  try {
    let blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    const updateData = req.body;
    updateData.updatedAt = new Date();
    Object.assign(blog, updateData);

    await blog.save();

    res.json({
      success: true,
      message: 'Cập nhật bài blog thành công',
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật bài blog',
      error: error.message
    });
  }
};

// @desc    Xóa blog (Admin)
// @route   DELETE /api/blogs/:id
// @access  Private (Admin)
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    // Xóa tất cả comment của blog
    await Comment.deleteMany({ blogId: req.params.id });

    res.json({
      success: true,
      message: 'Xóa bài blog thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa bài blog',
      error: error.message
    });
  }
};

// @desc    Like/Unlike blog
// @route   POST /api/blogs/:id/like
// @access  Private
exports.toggleLikeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    const userId = req.user.id;
    const likedIndex = blog.likedBy.indexOf(userId);

    if (likedIndex === -1) {
      blog.likedBy.push(userId);
      blog.likes += 1;
    } else {
      blog.likedBy.splice(likedIndex, 1);
      blog.likes -= 1;
    }

    await blog.save();

    res.json({
      success: true,
      message: 'Cập nhật like thành công',
      data: { likes: blog.likes, isLiked: likedIndex === -1 }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật like',
      error: error.message
    });
  }
};
