import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark' | 'custom';

interface CustomTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
}

interface ThemeContextType {
  theme: ThemeMode;
  customTheme: CustomTheme;
  setTheme: (theme: ThemeMode) => void;
  updateCustomTheme: (theme: Partial<CustomTheme>) => void;
  resetCustomTheme: () => void;
}

const defaultCustomTheme: CustomTheme = {
  primary: '#3B82F6',
  secondary: '#64748B',
  accent: '#10B981',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#1E293B',
  textSecondary: '#64748B',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [customTheme, setCustomTheme] = useState<CustomTheme>(defaultCustomTheme);

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme') as ThemeMode;
    const savedCustomTheme = localStorage.getItem('customTheme');
    
    if (savedTheme) {
      setThemeState(savedTheme);
    }
    
    if (savedCustomTheme) {
      try {
        setCustomTheme(JSON.parse(savedCustomTheme));
      } catch (error) {
        console.error('Error parsing custom theme:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('custom');
    } else if (theme === 'custom') {
      root.classList.add('custom');
      root.classList.remove('dark');
      
      // Apply custom CSS variables
      root.style.setProperty('--custom-primary', customTheme.primary);
      root.style.setProperty('--custom-secondary', customTheme.secondary);
      root.style.setProperty('--custom-accent', customTheme.accent);
      root.style.setProperty('--custom-background', customTheme.background);
      root.style.setProperty('--custom-surface', customTheme.surface);
      root.style.setProperty('--custom-text', customTheme.text);
      root.style.setProperty('--custom-text-secondary', customTheme.textSecondary);
    } else {
      root.classList.remove('dark', 'custom');
    }
  }, [theme, customTheme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const updateCustomTheme = (updates: Partial<CustomTheme>) => {
    const newCustomTheme = { ...customTheme, ...updates };
    setCustomTheme(newCustomTheme);
    localStorage.setItem('customTheme', JSON.stringify(newCustomTheme));
  };

  const resetCustomTheme = () => {
    setCustomTheme(defaultCustomTheme);
    localStorage.setItem('customTheme', JSON.stringify(defaultCustomTheme));
  };

  const value = {
    theme,
    customTheme,
    setTheme,
    updateCustomTheme,
    resetCustomTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;