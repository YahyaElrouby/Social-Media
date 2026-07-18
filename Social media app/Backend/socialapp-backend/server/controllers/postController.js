const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * @desc    Create a new post
 * @route   POST /api/posts
 * @access  Private
 */
const createPost = async (req, res) => {
  try {
    const { content, tags, visibility } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Post content is required' });
    }

    const postData = {
      user: req.user._id,
      content: content.trim(),
      visibility: visibility || 'public',
    };

    // Parse tags
    if (tags) {
      postData.tags = typeof tags === 'string'
        ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
        : tags;
    } else {
      // Auto-extract hashtags from content
      const hashtagRegex = /#(\w+)/g;
      const autoTags = [];
      let match;
      while ((match = hashtagRegex.exec(content)) !== null) {
        autoTags.push(match[1].toLowerCase());
      }
      if (autoTags.length) postData.tags = autoTags;
    }

    // Handle image upload
    if (req.file) {
      postData.image = `/uploads/posts/${req.file.filename}`;
    }

    const post = await Post.create(postData);

    // Populate user before returning
    const populatedPost = await Post.findById(post._id)
      .populate('user', 'name username avatar isVerified');

    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all posts (feed)
 * @route   GET /api/posts
 * @access  Private
 */
const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { feed } = req.query;

    let query = { visibility: 'public' };

    // If feed=true, show only posts from followed users
    if (feed === 'true' && req.user) {
      const currentUser = await User.findById(req.user._id);
      const followingIds = [...currentUser.following, req.user._id];
      query = { user: { $in: followingIds } };
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar');

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get single post
 * @route   GET /api/posts/:id
 * @access  Public
 */
const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name username avatar isVerified bio')
      .populate('comments.user', 'name username avatar isVerified');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update post
 * @route   PUT /api/posts/:id
 * @access  Private
 */
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const { content, tags, visibility } = req.body;

    if (content !== undefined) post.content = content;
    if (visibility !== undefined) post.visibility = visibility;
    if (tags !== undefined) {
      post.tags = typeof tags === 'string'
        ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
        : tags;
    }
    post.isEdited = true;

    const updated = await post.save();
    const populated = await Post.findById(updated._id)
      .populate('user', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete post
 * @route   DELETE /api/posts/:id
 * @access  Private
 */
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();

    res.json({ message: 'Post deleted successfully', postId: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Like / Unlike post
 * @route   PUT /api/posts/like/:id
 * @access  Private
 */
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user._id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== userId.toString());
    } else {
      // Like
      post.likes.push(userId);

      // Create notification (don't notify yourself)
      if (post.user.toString() !== userId.toString()) {
        const notification = await Notification.create({
          recipient: post.user,
          sender: userId,
          type: 'like',
          post: post._id,
        });

        // Emit socket notification
        const io = req.app.get('io');
        if (io) {
          io.emit(`notification:${post.user}`, {
            ...notification.toObject(),
            sender: req.user,
          });
        }
      }
    }

    await post.save();

    res.json({
      likes: post.likes,
      isLiked: !isLiked,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Add comment to post
 * @route   POST /api/posts/comment/:id
 * @access  Private
 */
const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = {
      user: req.user._id,
      text: text.trim(),
    };

    post.comments.unshift(comment);
    await post.save();

    // Populate the post with user data
    const updated = await Post.findById(post._id)
      .populate('user', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar isVerified');

    // Create notification (don't notify yourself)
    if (post.user.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
      });

      const io = req.app.get('io');
      if (io) {
        io.emit(`notification:${post.user}`, {
          ...notification.toObject(),
          sender: req.user,
        });
      }
    }

    res.status(201).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete comment from post
 * @route   DELETE /api/posts/comment/:postId/:commentId
 * @access  Private
 */
const deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (
      comment.user.toString() !== req.user._id.toString() &&
      post.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    post.comments = post.comments.filter(c => c._id.toString() !== commentId);
    await post.save();

    const updated = await Post.findById(post._id)
      .populate('user', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Bookmark / Unbookmark post
 * @route   PUT /api/posts/bookmark/:id
 * @access  Private
 */
const bookmarkPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const user = await User.findById(req.user._id);
    const isBookmarked = user.bookmarks.includes(req.params.id);

    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== req.params.id);
      post.bookmarkedBy = post.bookmarkedBy.filter(id => id.toString() !== req.user._id.toString());
    } else {
      user.bookmarks.push(req.params.id);
      post.bookmarkedBy.push(req.user._id);
    }

    await user.save({ validateBeforeSave: false });
    await post.save();

    res.json({ bookmarked: !isBookmarked });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
  bookmarkPost,
};
