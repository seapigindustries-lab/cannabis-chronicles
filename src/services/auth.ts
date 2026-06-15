import AsyncStorage from '@react-native-async-storage/async-storage';

const PIN_STORAGE_KEY = '@weedtracker_pin';
const PIN_ENABLED_KEY = '@weedtracker_pin_enabled';

export interface AuthResult {
  success: boolean;
  error?: string;
}

export const PIN_STORAGE_KEY = '@weedtracker_pin';
export const PIN_ENABLED_KEY = '@weedtracker_pin_enabled';

const validatePin = (pin: string): AuthResult => {
  if (pin.length < 4 || pin.length > 6) {
    return { success: false, error: 'PIN must be 4-6 digits' };
  }
  
  if (!/^\d+$/.test(pin)) {
    return { success: false, error: 'PIN must contain only numbers' };
  }
  
  return { success: true };
};

const handleStorageError = (error: any, message: string): AuthResult => {
  return { success: false, error: message };
};

export const setPin = async (pin: string): Promise<AuthResult> => {
  const validation = validatePin(pin);
  if (!validation.success) return validation;
  
  try {
    await AsyncStorage.setItem(PIN_STORAGE_KEY, pin);
    await AsyncStorage.setItem(PIN_ENABLED_KEY, 'true');
    return { success: true };
  } catch (e) {
    return handleStorageError(e, 'Failed to save PIN');
  }
};

export const verifyPin = async (pin: string): Promise<AuthResult> => {
  try {
    const storedPin = await AsyncStorage.getItem(PIN_STORAGE_KEY);
    
    if (!storedPin) {
      return { success: false, error: 'No PIN set' };
    }
    
    return pin === storedPin ? { success: true } : { success: false, error: 'Incorrect PIN' };
  } catch (e) {
    return handleStorageError(e, 'Failed to verify PIN');
  }
};

export const isPinEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await AsyncStorage.getItem(PIN_ENABLED_KEY);
    return enabled === 'true';
  } catch (e) {
    return false;
  }
};

export const disablePin = async (): Promise<AuthResult> => {
  try {
    await AsyncStorage.removeItem(PIN_STORAGE_KEY);
    await AsyncStorage.removeItem(PIN_ENABLED_KEY);
    return { success: true };
  } catch (e) {
    return handleStorageError(e, 'Failed to disable PIN');
  }
};

export const clearAuth = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([PIN_STORAGE_KEY, PIN_ENABLED_KEY]);
  } catch (e) {
    console.error('Failed to clear auth:', e);
  }
};