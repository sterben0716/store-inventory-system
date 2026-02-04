import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: (user) => {
        // Token is now in httpOnly cookie, don't store it
        set({ user, isAuthenticated: true });
      },

      logout: () => {
        // Token will be cleared by backend
        set({ user: null, isAuthenticated: false });
      },

      updateUser: (user) => {
        set({ user });
      }
    }),
    {
      name: 'auth-storage',
      getStorage: () => localStorage,
      // Only persist user data, not token
      partialize: (state) => ({ 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      })
    }
  )
);

export default useAuthStore;