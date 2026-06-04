import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeName, ThemeVariant, ThemeColors, Theme, themes, getTheme, getThemeColors } from '../constants/theme';

const THEME_STORAGE_KEY = '@weedtracker_theme';
const VARIANT_STORAGE_KEY = '@weedtracker_theme_variant';

interface ThemeContextType {
  theme: ThemeName;
  variant: ThemeVariant;
  colors: ThemeColors;
  themeConfig: Theme;
  setTheme: (name: ThemeName) => void;
  setVariant: (v: ThemeVariant) => void;
  toggleVariant: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeName>('minimal');
  const [variant, setVariantState] = useState<ThemeVariant>('dark');
  const [isLoaded, setIsLoaded] = useState(false);

  const colors = getThemeColors(theme, variant);
  const themeConfig = getTheme(theme);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const [savedTheme, savedVariant] = await Promise.all([
        AsyncStorage.getItem(THEME_STORAGE_KEY),
        AsyncStorage.getItem(VARIANT_STORAGE_KEY),
      ]);

      if (savedTheme && (savedTheme === 'minimal' || savedTheme === 'pear' || savedTheme === 'cheech' || savedTheme === 'chong')) {
        setThemeState(savedTheme as ThemeName);
      }

      if (savedVariant && (savedVariant === 'light' || savedVariant === 'dark')) {
        setVariantState(savedVariant as ThemeVariant);
      }
    } catch (e) {
      console.error('Failed to load theme:', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const setTheme = useCallback(async (name: ThemeName) => {
    setThemeState(name);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, name);
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  }, []);

  const setVariant = useCallback(async (v: ThemeVariant) => {
    setVariantState(v);
    try {
      await AsyncStorage.setItem(VARIANT_STORAGE_KEY, v);
    } catch (e) {
      console.error('Failed to save variant:', e);
    }
  }, []);

  const toggleVariant = useCallback(() => {
    const newVariant = variant === 'light' ? 'dark' : 'light';
    setVariant(newVariant);
  }, [variant, setVariant]);

  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, variant, colors, themeConfig, setTheme, setVariant, toggleVariant }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;