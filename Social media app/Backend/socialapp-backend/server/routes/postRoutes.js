const express = require('express');
const router = express.Router();
const {
  createPost, getPosts, getPost, updatePost, deletePost,
  likePost, addComment, deleteComment, bookmarkPost
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', optionalAuth, getPosts);
router.post('/', protect, upload.single('postImage'), createPost);
router.get('/:id', optionalAuth, getPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.put('/like/:id', protect, likePost);
router.post('/comment/:id', protect, addComment);
router.delete('/comment/:postId/:commentId', protect, deleteComment);
router.put('/bookmark/:id', protect, bookmarkPost);

module.exports = router;
