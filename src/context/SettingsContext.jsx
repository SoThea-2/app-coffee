import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  storeName: 'Brew & Bean',
  tagline: 'Artisan Coffee',
  phone: '',
  email: '',
  address: 'Visit our coffee counter for pickup',
  openingHours: 'Daily 7:00 AM – 8:00 PM',
  deliveryFee: 1.5,
  freeDeliveryThreshold: 0,
  enableCashPayment: true,
  enableQrPayment: true,
  qrMerchantName: 'Brew & Bean Cafe',
  qrPaymentInstructions:
    'Scan with your mobile banking app, complete the transfer, and confirm your order. Our team will verify payment shortly.',
  qrImage: '',
  estimatedPickupMinutes: 10,
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data?.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
    } catch {
      // Keep fallback defaults if API temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
