import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../services/api';

export const fetchStock = createAsyncThunk(
  'stock/fetchStock',
  async ({ page = 1, perPage = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/stock?page=${page}&per_page=${perPage}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stock');
    }
  }
);

export const fetchStockMovements = createAsyncThunk(
  'stock/fetchStockMovements',
  async ({ page = 1, perPage = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/stock/movements?page=${page}&per_page=${perPage}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch movements');
    }
  }
);

export const fetchStockStats = createAsyncThunk(
  'stock/fetchStockStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/stock/stats');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stock stats');
    }
  }
);

export const adjustStock = createAsyncThunk(
  'stock/adjustStock',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axios.post('/stock/adjust', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to adjust stock');
    }
  }
);

export const updateStockMovement = createAsyncThunk(
  'stock/updateStockMovement',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/stock/movements/${id}`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update movement');
    }
  }
);

export const deleteStockMovement = createAsyncThunk(
  'stock/deleteStockMovement',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/stock/movements/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete movement');
    }
  }
);

const stockSlice = createSlice({
  name: 'stock',
  initialState: {
    items: [], // Current stock levels
    movements: [], // History
    stats: {
      total_items: 0,
      low_stock: 0,
      total_quantity: 0
    },
    loading: false,
    error: null,
    pagination: {},
  },
  reducers: {
    clearStockError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Stock
      .addCase(fetchStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStock.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = {
          current_page: action.payload.current_page,
          last_page: action.payload.last_page,
          total: action.payload.total,
        };
      })
      .addCase(fetchStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Movements
      .addCase(fetchStockMovements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockMovements.fulfilled, (state, action) => {
        state.loading = false;
        state.movements = action.payload.data;
        state.pagination = {
          current_page: action.payload.current_page,
          last_page: action.payload.last_page,
          total: action.payload.total,
        };
      })
      .addCase(fetchStockMovements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Stats
      .addCase(fetchStockStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      // Adjust Stock
      .addCase(adjustStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adjustStock.fulfilled, (state) => {
        state.loading = false;
        // Ideally we should update the specific item in state, but simpler to refetch or let component handle it
        // We'll append to movements locally for immediate feedback
        // Note: The response from adjust is the Stock object, not Movement. 
        // So we might just want to refetch movements or rely on caller to refetch.
      })
      .addCase(adjustStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Movement
      .addCase(updateStockMovement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStockMovement.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.movements.findIndex(m => m.id === action.payload.id);
        if (index !== -1) {
          state.movements[index] = action.payload;
        }
      })
      .addCase(updateStockMovement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Movement
      .addCase(deleteStockMovement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteStockMovement.fulfilled, (state, action) => {
        state.loading = false;
        state.movements = state.movements.filter(m => m.id !== action.payload);
      })
      .addCase(deleteStockMovement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStockError } = stockSlice.actions;
export default stockSlice.reducer;
