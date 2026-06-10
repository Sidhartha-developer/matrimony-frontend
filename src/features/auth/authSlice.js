import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

const storedUser = getStoredUser();

// LOGIN
export const loginUser = createAsyncThunk(
  "auth/login",
  async (data, thunkAPI) => {
    try {
      const res = await API.post("/auth/login", data);
      localStorage.setItem("token", res.data.token);
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || "Login failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser,
    token: localStorage.getItem("token") || null,
    role: storedUser?.role || null,
    loading: false,
    error: null,
  },
reducers: {
  logout: (state) => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    state.user = null;
    state.token = null;
    state.role = null;
  },

  // 🔥 ADD THIS
  setUser: (state, action) => {
    state.user = action.payload;
    state.role = action.payload?.role;

    localStorage.setItem("user", JSON.stringify(action.payload));
  },

  setCredentials: (state, action) => {
    state.token = action.payload?.token || null;
    state.user = action.payload?.user || null;
    state.role = action.payload?.user?.role || null;
    state.error = null;

    if (action.payload?.token) {
      localStorage.setItem("token", action.payload.token);
    }

    if (action.payload?.user) {
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    }
  },
},
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.role = action.payload.user?.role; 
        localStorage.setItem("token", action.payload.token);
        localStorage.setItem("user", JSON.stringify(action.payload.user));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, setUser, setCredentials } = authSlice.actions;
export default authSlice.reducer;
