import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../services/api';

export const fetchAppointments = createAsyncThunk(
  'appointments/fetch',
  async () => apiRequest('/api/appointments')
);

export const createAppointment = createAsyncThunk(
  'appointments/create',
  async (appointment) => apiRequest('/api/appointments', {
    method: 'POST',
    body: JSON.stringify(appointment)
  })
);

const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    appointmentsLoaded(state, action) {
      state.items = action.payload;
    }
  },
  extraReducers(builder) {
    builder
      .addCase(fetchAppointments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Unable to load appointments';
      })
      .addCase(createAppointment.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      });
  }
});

export const { appointmentsLoaded } = appointmentsSlice.actions;
export default appointmentsSlice.reducer;
