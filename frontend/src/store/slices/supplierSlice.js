import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchSuppliers = createAsyncThunk('suppliers/fetchAll', async () => {
  const response = await api.get('/suppliers');
  return response.data;
});

export const fetchSupplierById = createAsyncThunk('suppliers/fetchById', async (id) => {
  const response = await api.get(`/suppliers/${id}`);
  return response.data;
});

export const createSupplier = createAsyncThunk('suppliers/create', async (data) => {
  const response = await api.post('/suppliers', data);
  return response.data;
});

export const updateSupplier = createAsyncThunk('suppliers/update', async ({ id, data }) => {
  const response = await api.put(`/suppliers/${id}`, data);
  return response.data;
});

export const deleteSupplier = createAsyncThunk('suppliers/delete', async (id) => {
  await api.delete(`/suppliers/${id}`);
  return id;
});

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState: {
    items: [],
    currentSupplier: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentSupplier: (state) => {
      state.currentSupplier = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch By ID
      .addCase(fetchSupplierById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplierById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSupplier = action.payload;
      })
      .addCase(fetchSupplierById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Create
      .addCase(createSupplier.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      // Update
      .addCase(updateSupplier.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentSupplier && state.currentSupplier.id === action.payload.id) {
          state.currentSupplier = action.payload;
        }
      })
      // Delete
      .addCase(deleteSupplier.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
      });
  },
});

export const { clearCurrentSupplier } = supplierSlice.actions;
export default supplierSlice.reducer;
