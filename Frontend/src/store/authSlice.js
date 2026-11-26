import { createSlice } from '@reduxjs/toolkit';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem('medicare-session')) || null;
  } catch {
    return null;
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { session: readSession() },
  reducers: {
    sessionUpdated(state, action) {
      state.session = action.payload;
    },
    sessionCleared(state) {
      state.session = null;
    }
  }
});

export const { sessionUpdated, sessionCleared } = authSlice.actions;
export default authSlice.reducer;
