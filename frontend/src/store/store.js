import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import categoryReducer from './slices/categorySlice';
import stockReducer from './slices/stockSlice';
import uiReducer from './slices/uiSlice';
import userReducer from './slices/userSlice';
import supplierReducer from './slices/supplierSlice';
import dashboardReducer from './slices/dashboardSlice';
import warehouseReducer from './slices/warehouseSlice';
import customerReducer from './slices/customerSlice';
import orderReducer from './slices/orderSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    categories: categoryReducer,
    stock: stockReducer,
    ui: uiReducer,
    users: userReducer,
    suppliers: supplierReducer,
    customers: customerReducer,
    orders: orderReducer,
    dashboard: dashboardReducer,
    warehouses: warehouseReducer,
  },
});
