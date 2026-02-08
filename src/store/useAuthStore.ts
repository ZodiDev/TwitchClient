import { create } from 'zustand';
import { persist } from 'zustand/middleware';



interface AuthState {
  accessToken: string | null;
  user: any | null;
  clientId: string;
  followedChannels: string[]; // List of logins
  setAccessToken: (token: string | null) => void;
  setUser: (user: any | null) => void;
  setFollowedChannels: (channels: string[]) => void;
  setClientId: (id: string) => void;
  followChannel: (channel: string) => void;
  unfollowChannel: (channel: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      clientId: import.meta.env.VITE_TWITCH_CLIENT_ID || import.meta.env.VITE_TWITCH_CLIENTID || '',
      followedChannels: [],
      setAccessToken: (token) => set({ accessToken: token }),
      setUser: (user) => set({ user }),
      setFollowedChannels: (channels) => set({ followedChannels: channels }),
      setClientId: (id) => set({ clientId: id }),
      followChannel: (channel) => set((state) => ({ 
          followedChannels: state.followedChannels.includes(channel) 
            ? state.followedChannels 
            : [...state.followedChannels, channel] 
      })),
      unfollowChannel: (channel) => set((state) => ({ 
          followedChannels: state.followedChannels.filter(c => c !== channel) 
      })),
      logout: () => set({ accessToken: null, user: null, followedChannels: [] }),
    }),
    {
      name: 'twitch-auth-storage',
    }
  )
);
