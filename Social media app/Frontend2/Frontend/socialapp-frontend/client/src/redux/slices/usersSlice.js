import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { usersAPI } from '../../services/api';

export const fetchUser = createAsyncThunk('users/fetchUser', async (id, { rejectWithValue }) => {
  try {
    const { data } = await usersAPI.getById(id);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'User not found');
  }
});

export const fetchUserPosts = createAsyncThunk('users/fetchUserPosts', async ({ id, page = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await usersAPI.getPosts(id, page);
    return { ...data, page };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
  }
});

export const followUser = createAsyncThunk('users/follow', async (userId, { rejectWithValue }) => {
  try {
    const { data } = await usersAPI.follow(userId);
    return { userId, ...data };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to follow user');
  }
});

export const fetchSuggestions = createAsyncThunk('users/suggestions', async (_, { rejectWithValue }) => {
  try {
    const { data } = await usersAPI.getSuggestions();
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    profile: null,
    userPosts: [],
    suggestions: [],
    loading: false,
    postsLoading: false,
    error: null,
    userPostsHasMore: true,
    userPostsPage: 1,
  },
  reducers: {
    clearProfile: (state) => {
      state.profile = null;
      state.userPosts = [];
      state.userPostsPage = 1;
      state.userPostsHasMore = true;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUserPosts.pending, (state) => {
        state.postsLoading = true;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.postsLoading = false;
        const { posts, hasMore, page } = action.payload;
        if (page === 1) {
          state.userPosts = posts;
        } else {
          const existingIds = new Set(state.userPosts.map(p => p._id));
          state.userPosts = [...state.userPosts, ...posts.filter(p => !existingIds.has(p._id))];
        }
        state.userPostsHasMore = hasMore ?? posts.length === 10;
        state.userPostsPage = page;
      })
      .addCase(fetchUserPosts.rejected, (state) => {
        state.postsLoading = false;
      })
      .addCase(followUser.fulfilled, (state, action) => {
        const { userId, following } = action.payload;
        if (state.profile && state.profile._id === userId) {
          if (following) {
            state.profile.followers = [...(state.profile.followers || []), 'me'];
          } else {
            state.profile.followers = (state.profile.followers || []).slice(0, -1);
          }
        }
        // Update suggestions
        state.suggestions = state.suggestions.filter(u => u._id !== userId);
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.suggestions = action.payload;
      });
  },
});

export const { clearProfile, clearError } = usersSlice.actions;
export default usersSlice.reducer;
