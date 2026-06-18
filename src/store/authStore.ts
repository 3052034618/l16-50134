import { create } from 'zustand';
import type { User } from '@/types';
import { getDefaultUser } from '@/data/users';
import { getLocalStorage, setLocalStorage } from '@/hooks/useLocalStorage';

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const storedUser = getLocalStorage<User | null>('auth_user', null);
const initialUser = storedUser || getDefaultUser();

export const useAuthStore = create<AuthState>((set) => ({
  user: initialUser,
  isLoggedIn: !!initialUser,
  login: (user) => {
    setLocalStorage('auth_user', user);
    set({ user, isLoggedIn: true });
  },
  logout: () => {
    setLocalStorage('auth_user', null);
    set({ user: null, isLoggedIn: false });
  },
  updateUser: (userData) => {
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...userData };
      setLocalStorage('auth_user', updatedUser);
      return { user: updatedUser };
    });
  },
}));
