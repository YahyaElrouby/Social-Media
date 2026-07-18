import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { postsAPI } from '../../services/api';

export const fetchPosts = createAsyncThunk('posts/fetchAll', async ({ page = 1, feed = false } = {}, { rejectWithValue }) => {
  try {
    const { data } = await postsAPI.getAll(page, feed);
    return { ...data, page };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
  }
});

export const createPost = createAsyncThunk('posts/create', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await postsAPI.create(formData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create post');
  }
});

export const deletePost = createAsyncThunk('posts/delete', async (postId, { rejectWithValue }) => {
  try {
    await postsAPI.delete(postId);
    return postId;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
  }
});

export const likePost = createAsyncThunk('posts/like', async (postId, { rejectWithValue }) => {
  try {
    const { data } = await postsAPI.like(postId);
    return { postId, ...data };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to like post');
  }
});

export const addComment = createAsyncThunk('posts/addComment', async ({ postId, text }, { rejectWithValue }) => {
  try {
    const { data } = await postsAPI.addComment(postId, text);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add comment');
  }
});

export const bookmarkPost = createAsyncThunk('posts/bookmark', async (postId, { rejectWithValue }) => {
  try {
    const { data } = await postsAPI.bookmark(postId);
    return { postId, ...data };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to bookmark post');
  }
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    posts: [],
    currentPost: null,
    loading: false,
    error: null,
    hasMore: true,
    currentPage: 1,
    totalPages: 1,
  },
  reducers: {
    clearPosts: (state) => {
      state.posts = [];
      state.currentPage = 1;
      state.hasMore = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    optimisticLike: (state, action) => {
      const { postId, userId } = action.payload;
      const post = state.posts.find(p => p._id === postId);
      if (post) {
        const isLiked = post.likes.includes(userId);
        if (isLiked) {
          post.likes = post.likes.filter(id => id !== userId);
        } else {
          post.likes.push(userId);
        }
      }
    },
    prependPost: (state, action) => {
      state.posts.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        const { posts, hasMore, totalPages, page } = action.payload;
        if (page === 1) {
          state.posts = posts;
        } else {
          // Avoid duplicates when paginating
          const existingIds = new Set(state.posts.map(p => p._id));
          const newPosts = posts.filter(p => !existingIds.has(p._id));
          state.posts = [...state.posts, ...newPosts];
        }
        state.hasMore = hasMore;
        state.totalPages = totalPages;
        state.currentPage = page;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create post
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      // Delete post
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(p => p._id !== action.payload);
      })
      // Like post
      .addCase(likePost.fulfilled, (state, action) => {
        const { postId, likes } = action.payload;
        const post = state.posts.find(p => p._id === postId);
        if (post) {
          post.likes = likes;
        }
      })
      // Add comment
      .addCase(addComment.fulfilled, (state, action) => {
        const idx = state.posts.findIndex(p => p._id === action.payload._id);
        if (idx !== -1) {
          state.posts[idx] = action.payload;
        }
      })
      // Bookmark
      .addCase(bookmarkPost.fulfilled, (state, action) => {
        const { postId, bookmarked } = action.payload;
        const post = state.posts.find(p => p._id === postId);
        if (post) {
          post.isBookmarked = bookmarked;
        }
      });
  },
});

export const { clearPosts, clearError, optimisticLike, prependPost } = postsSlice.actions;
export default postsSlice.reducer;
