import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import RoleRoute from './RoleRoutes';
import * as P from './lazyImports';
import { actions, routes } from './permission';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<P.Login />} />
      <Route path="/register" element={<P.Register />} />
      <Route path="/unauthorized" element={<div>403 - Unauthorized</div>} />

      <Route path="/" element={<ProtectedRoute><P.Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<RoleRoute allowedRoles={routes.dashboard}><P.Dashboard /></RoleRoute>} />
        <Route path="profile" element={<RoleRoute allowedRoles={actions.profile.read}><P.ProfilePage /></RoleRoute>} />

        <Route path="products">
          <Route index element={<RoleRoute allowedRoles={actions.products.read}><P.ProductList /></RoleRoute>} />
          <Route path="create" element={<RoleRoute allowedRoles={actions.products.create}><P.ProductCreate /></RoleRoute>} />
          <Route path=":id" element={<RoleRoute allowedRoles={actions.products.read}><P.ProductDetail /></RoleRoute>} />
          <Route path=":id/edit" element={<RoleRoute allowedRoles={actions.products.update}><P.ProductEdit /></RoleRoute>} />
        </Route>

        <Route path="stock" element={<RoleRoute allowedRoles={actions.stock.read}><P.StockManagement /></RoleRoute>} />

        <Route path="categories">
          <Route index element={<RoleRoute allowedRoles={actions.categories.read}><P.CategoryList /></RoleRoute>} />
          <Route path="create" element={<RoleRoute allowedRoles={actions.categories.create}><P.CategoryCreate /></RoleRoute>} />
          <Route path=":id/edit" element={<RoleRoute allowedRoles={actions.categories.update}><P.CategoryEdit /></RoleRoute>} />
        </Route>

        {/* Stocker + Admin only */}
        <Route path="warehouses" element={
          <RoleRoute allowedRoles={actions.warehouses.read}>
            <P.WarehouseList />
          </RoleRoute>
        } />
        <Route path="suppliers" element={
          <RoleRoute allowedRoles={actions.suppliers.read}>
            <P.SupplierList />
          </RoleRoute>
        } />
        <Route path="reports">
          <Route path="inventory" element={
            <RoleRoute allowedRoles={actions.reports.read}>
              <P.InventoryReport />
            </RoleRoute>
          } />
        </Route>

        <Route path="orders">
          <Route index element={<RoleRoute allowedRoles={actions.orders.read}><P.OrderList /></RoleRoute>} />
          <Route path="create" element={<RoleRoute allowedRoles={actions.orders.create}><P.OrderCreate /></RoleRoute>} />
          <Route path=":id" element={<RoleRoute allowedRoles={actions.orders.read}><P.OrderDetails /></RoleRoute>} />
        </Route>

        <Route path="customers" element={<RoleRoute allowedRoles={actions.customers.read}><P.CustomerList /></RoleRoute>} />

        {/* Admin only (Admin + User = staff) */}
        <Route path="users">
          <Route index element={<RoleRoute allowedRoles={actions.users.read}><P.UserList /></RoleRoute>} />
          <Route path="create" element={<RoleRoute allowedRoles={actions.users.create}><P.UserCreate /></RoleRoute>} />
          <Route path=":id/edit" element={<RoleRoute allowedRoles={actions.users.update}><P.UserEdit /></RoleRoute>} />
        </Route>
      </Route>
    </Routes>
  );
}