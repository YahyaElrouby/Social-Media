const express = require('express');
const router = express.Router();
const { getUser, updateUser, followUser, getUserPosts, getSuggestions, getBookmarks } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/suggestions', protect, getSuggestions);
router.get('/bookmarks', protect, getBookmarks);
router.get('/:id', getUser);
router.put('/:id', protect, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), updateUser);
router.put('/follow/:id', protect, followUser);
router.get('/:id/posts', getUserPosts);

module.exports = router;
