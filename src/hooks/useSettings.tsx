import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type SettingsContextType = {
  darkMode: boolean;
  notificationsEnabled: boolean;
  loading: boolean;
  setDarkMode: (value: boolean) => Promise<void>;
  setNotificationsEnabled: (value: boolean) => Promise<void>;
  resetSettings: () => Promise<void>;
};

const STORAGE_KEY = "budgetra_settings";

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkModeState] = useState(false);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);
        setDarkModeState(Boolean(parsed.darkMode));
        setNotificationsEnabledState(
          parsed.notificationsEnabled !== false
        );
      }
    } catch (error) {
      console.log("Failed to load settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (next: {
    darkMode: boolean;
    notificationsEnabled: boolean;
  }) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setDarkModeState(next.darkMode);
    setNotificationsEnabledState(next.notificationsEnabled);
  };

  const setDarkMode = async (value: boolean) => {
    await saveSettings({
      darkMode: value,
      notificationsEnabled,
    });
  };

  const setNotificationsEnabled = async (value: boolean) => {
    await saveSettings({
      darkMode,
      notificationsEnabled: value,
    });
  };

  const resetSettings = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setDarkModeState(false);
    setNotificationsEnabledState(true);
  };

  return (
    <SettingsContext.Provider
      value={{
        darkMode,
        notificationsEnabled,
        loading,
        setDarkMode,
        setNotificationsEnabled,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }

  return context;
}