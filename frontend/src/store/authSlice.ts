import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState { user: any | null; accessToken: string | null; }
const initialState: AuthState = { user: null, accessToken: null };

const slice = createSlice({
  name: 'auth', initialState,
  reducers: {
    setCredentials: (s, a: PayloadAction<AuthState>) => { s.user = a.payload.user; s.accessToken = a.payload.accessToken; },
    logout: (s) => { s.user = null; s.accessToken = null; },
  },
});
export const { setCredentials, logout } = slice.actions;
export default slice.reducer;
