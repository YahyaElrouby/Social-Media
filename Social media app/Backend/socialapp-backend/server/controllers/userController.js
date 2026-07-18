const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const path = require('path');

/**
 * @desc    Get user profile by ID or username
 * @route   GET /api/users/:id
 * @access  Public
 */
const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Try finding by ID first, then by username
    let user = await User.findById(id)
      .populate('followers', 'name username avatar isVerified')
      .populate('following', 'name username avatar isVerified')
      .catch(() => null);

    if (!user) {
      user = await User.findOne({ username: id })
        .populate('followers', 'name username avatar isVerified')
        .populate('following', 'name username avatar isVerified');
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/:id
 * @access  Private
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check authorization
    if (req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const { name, bio, website, location } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (website !== undefined) updateData.website = website;
    if (location !== undefined) updateData.location = location;

    // Handle avatar upload
    if (req.files?.avatar) {
      updateData.avatar = `/uploads/avatars/${req.files.avatar[0].filename}`;
    }

    // Handle cover image upload
    if (req.files?.coverImage) {
      updateData.coverImage = `/uploads/covers/${req.files.coverImage[0].filename}`;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('followers', 'name username avatar')
      .populate('following', 'name username avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Follow / Unfollow a user
 * @route   PUT /api/users/follow/:id
 * @access  Private
 */
const followUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    if (id === currentUserId.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(id);
    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFollowing = userToFollow.followers.includes(currentUserId);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: id } });

      res.json({ message: 'Unfollowed successfully', following: false });
    } else {
      // Follow
      await User.findByIdAndUpdate(id, { $addToSet: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: id } });

      // Create notification
      if (id !== currentUserId.toString()) {
        const notification = await Notification.create({
          recipient: id,
          sender: currentUserId,
          type: 'follow',
        });

        // Emit socket notification
        const io = req.app.get('io');
        if (io) {
          io.emit(`notification:${id}`, {
            ...notification.toObject(),
            sender: req.user,
          });
        }
      }

      res.json({ message: 'Followed successfully', following: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get user's posts
 * @route   GET /api/users/:id/posts
 * @access  Public
 */
const getUserPosts = async (req, res) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Find user by ID or username
    let user = await User.findById(id).catch(() => null);
    if (!user) {
      user = await User.findOne({ username: id });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name username avatar isVerified')
      .populate('comments.user', 'name username avatar');

    const total = await Post.countDocuments({ user: user._id });

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get suggested users to follow
 * @route   GET /api/users/suggestions
 * @access  Private
 */
const getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const suggestions = await User.find({
      _id: { $nin: following },
      isActive: true,
    })
      .select('name username avatar bio isVerified followers')
      .limit(5)
      .sort({ followers: -1 });

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get user bookmarks
 * @route   GET /api/users/bookmarks
 * @access  Private
 */
const getBookmarks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      options: { sort: { createdAt: -1 }, skip, limit },
      populate: {
        path: 'user',
        select: 'name username avatar isVerified',
      },
    });

    res.json({ bookmarks: user.bookmarks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUser, updateUser, followUser, getUserPosts, getSuggestions, getBookmarks };
