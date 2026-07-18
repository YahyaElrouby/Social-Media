const express = require('express');
const router = express.Router();
const { searchUsers, searchPosts, globalSearch } = require('../controllers/searchController');

router.get('/', globalSearch);
router.get('/users', searchUsers);
router.get('/posts', searchPosts);

module.exports = router;
