const Comment = require('../models/Comment');
const Blog = require('../models/Blog');

// @desc    Lấy tất cả comment của bài blog
// @route   GET /api/comments/blog/:blogId
// @access  Public
exports.getCommentsByBlog = async (req, res) => {
  try {
    const comments = await Comment.find({ 
      blogId: req.params.blogId, 
      isApproved: true 
    })
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: comments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách bình luận',
      error: error.message
    });
  }
};

// @desc    Tạo comment mới
// @route   POST /api/comments
// @access  Private
exports.createComment = async (req, res) => {
  try {
    const { blogId, userName, userAvatar, comment, rating } = req.body;

    // Kiểm tra blog tồn tại
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài blog'
      });
    }

    const newComment = new Comment({
      blogId,
      userId: req.user?.id || null,
      userName,
      userAvatar,
      comment,
      rating: rating || 0,
      isApproved: true
    });

    await newComment.save();

    res.status(201).json({
      success: true,
      message: 'Tạo bình luận thành công',
      data: newComment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo bình luận',
      error: error.message
    });
  }
};

// @desc    Cập nhật comment
// @route   PUT /api/comments/:id
// @access  Private
exports.updateComment = async (req, res) => {
  try {
    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bình luận'
      });
    }

    // Kiểm tra quyền (user là người tạo hoặc admin)
    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền cập nhật bình luận này'
      });
    }

    const { comment: commentText, rating } = req.body;
    comment.comment = commentText || comment.comment;
    comment.rating = rating !== undefined ? rating : comment.rating;

    await comment.save();

    res.json({
      success: true,
      message: 'Cập nhật bình luận thành công',
      data: comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật bình luận',
      error: error.message
    });
  }
};

// @desc    Xóa comment
// @route   DELETE /api/comments/:id
// @access  Private
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bình luận'
      });
    }

    // Kiểm tra quyền
    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền xóa bình luận này'
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Xóa bình luận thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa bình luận',
      error: error.message
    });
  }
};

// @desc    Like/Unlike comment
// @route   POST /api/comments/:id/like
// @access  Private
exports.toggleLikeComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bình luận'
      });
    }

    const userId = req.user.id;
    const likedIndex = comment.likedBy.indexOf(userId);

    if (likedIndex === -1) {
      comment.likedBy.push(userId);
      comment.likes += 1;
    } else {
      comment.likedBy.splice(likedIndex, 1);
      comment.likes -= 1;
    }

    await comment.save();

    res.json({
      success: true,
      message: 'Cập nhật like thành công',
      data: { likes: comment.likes, isLiked: likedIndex === -1 }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật like',
      error: error.message
    });
  }
};
