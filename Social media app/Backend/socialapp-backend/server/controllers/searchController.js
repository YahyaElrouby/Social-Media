const User = require('../models/User');
const Post = require('../models/Post');

/**
 * @desc    Search users
 * @route   GET /api/search/users
 * @access  Public
 */
const searchUsers = async (req, res) => {
  try {
    const { q, limit = 10, page = 1 } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const skip = (page - 1) * limit;
    const regex = new RegExp(q.trim(), 'i');

    const users = await User.find({
      $or: [
        { name: regex },
        { username: regex },
        { bio: regex },
      ],
      isActive: true,
    })
      .select('name username avatar bio isVerified followers')
      .limit(parseInt(limit))
      .skip(skip);

    const total = await User.countDocuments({
      $or: [{ name: regex }, { username: regex }],
      isActive: true,
    });

    res.json({
      users,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Search posts
 * @route   GET /api/search/posts
 * @access  Public
 */
const searchPosts = async (req, res) => {
  try {
    const { q, limit = 10, page = 1, tag } = req.query;

    const skip = (page - 1) * limit;
    let query = { visibility: 'public' };

    if (tag) {
      query.tags = tag.toLowerCase();
    } else if (q && q.trim() !== '') {
      const regex = new RegExp(q.trim(), 'i');
      query = {
        visibility: 'public',
        $or: [
          { content: regex },
          { tags: { $in: [q.toLowerCase()] } },
        ],
      };
    } else {
      return res.status(400).json({ message: 'Search query or tag is required' });
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'name username avatar isVerified');

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Global search (users + posts)
 * @route   GET /api/search
 * @access  Public
 */
const globalSearch = async (req, res) => {
  try {
    const { q, limit = 5 } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Query is required' });
    }

    const regex = new RegExp(q.trim(), 'i');

    const [users, posts] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { username: regex }],
        isActive: true,
      })
        .select('name username avatar isVerified')
        .limit(parseInt(limit)),

      Post.find({
        content: regex,
        visibility: 'public',
      })
        .populate('user', 'name username avatar')
        .limit(parseInt(limit))
        .sort({ createdAt: -1 }),
    ]);

    res.json({ users, posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { searchUsers, searchPosts, globalSearch };
