import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserSettings {
  fontSize: number;
  lineHeight: number;
  alternatingBackground: boolean;
  showTimestamps: boolean;
  forceHighestQuality: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  fontSize: 13,
  lineHeight: 1.5,
  alternatingBackground: true,
  showTimestamps: true,
  forceHighestQuality: false,
};

interface SettingsState {
  // Map of userId -> UserSettings. Key 'default' for guests.
  userSettings: Record<string, UserSettings>; 
  
  // Actions targeting a specific user
  updateSettings: (userId: string, settings: Partial<UserSettings>) => void;
  
  // Helper to get settings (used inside store or components)
  getSettings: (userId: string) => UserSettings;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      userSettings: {},
      
      updateSettings: (userId, newSettings) => set((state) => {
        const current = state.userSettings[userId] || DEFAULT_SETTINGS;
        return {
            userSettings: {
                ...state.userSettings,
                [userId]: { ...current, ...newSettings }
            }
        };
      }),

      getSettings: (userId) => {
        return get().userSettings[userId] || DEFAULT_SETTINGS;
      }
    }),
    {
      name: 'twitch-settings-storage-v2', // Version bump to clear old schema
    }
  )
);
