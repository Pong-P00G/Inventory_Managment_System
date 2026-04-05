import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { 
    sidebarOpen: true,
    notifications: [] 
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    showNotification: (state, action) => {
      state.notifications.push({
        id: Date.now(),
        type: action.payload.type || 'info', // success, error, info, warning
        message: action.payload.message,
        duration: action.payload.duration || 3000
      });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    }
  }
});

export const { toggleSidebar, showNotification, removeNotification } = uiSlice.actions;
export default uiSlice.reducer;
