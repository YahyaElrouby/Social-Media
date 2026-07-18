import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { searchAPI } from '../../services/api';

export const globalSearch = createAsyncThunk('search/global', async (query, { rejectWithValue }) => {
  try {
    const { data } = await searchAPI.global(query);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const searchUsers = createAsyncThunk('search/users', async ({ q, page = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await searchAPI.users(q, page);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const searchPosts = createAsyncThunk('search/posts', async ({ q, page = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await searchAPI.posts(q, page);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    query: '',
    globalResults: { users: [], posts: [] },
    userResults: [],
    postResults: [],
    loading: false,
    error: null,
  },
  reducers: {
    setQuery: (state, action) => {
      state.query = action.payload;
    },
    clearResults: (state) => {
      state.globalResults = { users: [], posts: [] };
      state.userResults = [];
      state.postResults = [];
      state.query = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(globalSearch.pending, (state) => {
        state.loading = true;
      })
      .addCase(globalSearch.fulfilled, (state, action) => {
        state.loading = false;
        state.globalResults = action.payload;
      })
      .addCase(globalSearch.rejected, (state) => {
        state.loading = false;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.userResults = action.payload.users;
      })
      .addCase(searchPosts.fulfilled, (state, action) => {
        state.postResults = action.payload.posts;
      });
  },
});

export const { setQuery, clearResults } = searchSlice.actions;
export default searchSlice.reducer;
