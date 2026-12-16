import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createHotelApi,
  deleteHotelApi,
  fetchHotelByIdApi,
  fetchHotelsApi,
  updateHotelApi,
} from '../api/hotelApi';

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (overrideParams = {}, { getState, rejectWithValue }) => {
    try {
      const { hotels } = getState();
      const params = {
        title: overrideParams.title ?? hotels.filters.title,
        minPrice: overrideParams.minPrice ?? hotels.filters.minPrice,
        maxPrice: overrideParams.maxPrice ?? hotels.filters.maxPrice,
        sort: overrideParams.sort ?? hotels.filters.sort,
        limit: overrideParams.limit ?? hotels.limit,
        offset: overrideParams.offset ?? hotels.offset,
      };
      return await fetchHotelsApi(params);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load hotels');
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await fetchHotelByIdApi(id);
      return data.hotel;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load hotel details');
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      const data = await createHotelApi(formData);
      return data.hotel;
    } catch (err) {
      return rejectWithValue({
        message: err.message || 'Failed to create hotel',
        errors: err.errors || null,
      });
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const data = await updateHotelApi(id, formData);
      return data.hotel;
    } catch (err) {
      return rejectWithValue({
        message: err.message || 'Failed to update hotel',
        errors: err.errors || null,
      });
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async ({ id, deleteImage = true }, { rejectWithValue }) => {
    try {
      const data = await deleteHotelApi(id, deleteImage);
      return { id: Number(id), message: data.message || 'Hotel deleted successfully' };
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to delete hotel');
    }
  }
);

const initialState = {
  items: [],
  total: 0,
  limit: 5,
  offset: 0,
  filters: {
    title: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  },
  currentHotel: null,
  loadingList: false,
  loadingDetail: false,
  submitting: false,
  deletingId: null,
  error: null,
  formError: null,
  deleteSuccessMessage: '',
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      state.offset = 0;
    },
    resetFilters(state) {
      state.filters = {
        title: '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest',
      };
      state.offset = 0;
    },
    setOffset(state, action) {
      state.offset = action.payload;
    },
    clearCurrentHotel(state) {
      state.currentHotel = null;
      state.error = null;
    },
    clearFormError(state) {
      state.formError = null;
    },
    clearDeleteSuccess(state) {
      state.deleteSuccessMessage = '';
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loadingList = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loadingList = false;
        state.items = action.payload.hotels || [];
        state.total = action.payload.total ?? 0;
        state.limit = action.payload.limit ?? state.limit;
        state.offset = action.payload.offset ?? state.offset;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload || 'Unable to fetch hotels';
      })

      .addCase(fetchHotelById.pending, (state) => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.currentHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload || 'Hotel not found';
      })

      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
        state.formError = null;
      })
      .addCase(createHotel.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.submitting = false;
        state.formError = action.payload;
      })

      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
        state.formError = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        state.currentHotel = action.payload;
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.submitting = false;
        state.formError = action.payload;
      })

      .addCase(deleteHotel.pending, (state, action) => {
        state.deletingId = action.meta.arg.id;
        state.error = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.deletingId = null;
        state.deleteSuccessMessage = action.payload.message;
        if (state.currentHotel?.id === action.payload.id) {
          state.currentHotel = null;
        }
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload || 'Failed to delete hotel';
      });
  },
});

export const {
  setFilters,
  resetFilters,
  setOffset,
  clearCurrentHotel,
  clearFormError,
  clearDeleteSuccess,
  clearError,
} = hotelSlice.actions;

export default hotelSlice.reducer;
