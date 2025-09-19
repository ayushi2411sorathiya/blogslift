import React, { createContext, useContext, useEffect, useState } from 'react';
import { settingsService } from '@/services/api';

export const SettingsContext = createContext<any>(null);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('SettingsContext: Fetching settings...');
      const data = await settingsService.getSettings();
      // Fix: Use data.data for settings
      const settings = data && data.data ? data.data : data;
      console.log('SettingsContext: Settings fetched successfully:', settings);
      setSettings(settings);
    } catch (error) {
      console.error('SettingsContext: Error fetching settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch settings');
      setSettings(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, fetchSettings, loading, error }}>
      {children}
    </SettingsContext.Provider>
  );
}; 