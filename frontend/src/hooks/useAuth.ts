import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { api, setAccessToken } from '@/lib/api';
import { logout, setCredentials } from '@/store/authSlice';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, accessToken } = useAppSelector((state) => state.auth);

  const signIn = (nextUser: any, nextAccessToken: string) => {
    setAccessToken(nextAccessToken);
    dispatch(setCredentials({ user: nextUser, accessToken: nextAccessToken }));
  };

  const signOut = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      dispatch(logout());
    }
  };

  return {
    user,
    accessToken,
    isAuthenticated: Boolean(user),
    signIn,
    signOut,
  };
}
