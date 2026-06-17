// constants/ThemeContext.js - Updated with Black/White/Ash Dark Mode
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const LightTheme = {
  background: "#ffffff",
  backgroundSecondary: "#f8f9fa",
  text: "#1a1a2e",
  textSecondary: "#666666",
  primary: "#d10000",
  primaryDark: "#a00000",
  card: "#ffffff",
  border: "#e0e0e0",
  notification: "#ff4757",
  success: "#00b894",
  inputBg: "#fafafa",
  iconBg: "#f0f0f0",
};

export const DarkTheme = {
  background: "#000000",        // Pure Black
  backgroundSecondary: "#0a0a0a", // Slightly lighter black
  text: "#ffffff",              // Pure White
  textSecondary: "#9ca3af",     // Ash Gray
  primary: "#d10000",           // Keep brand red
  primaryDark: "#8b0000",
  card: "#111111",              // Dark Gray/Black
  border: "#1f1f1f",           // Dark Ash Border
  notification: "#ff4757",
  success: "#00b894",
  inputBg: "#1a1a1a",          // Dark input background
  iconBg: "#1f1f1f",           // Dark icon background
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [theme, setTheme] = useState(LightTheme);

  useEffect(() => {
    loadThemeMode();
  }, []);

  useEffect(() => {
    let actualDarkMode = false;
    if (themeMode === 'system') {
      actualDarkMode = systemColorScheme === 'dark';
    } else if (themeMode === 'dark') {
      actualDarkMode = true;
    } else {
      actualDarkMode = false;
    }
    
    setIsDarkMode(actualDarkMode);
    setTheme(actualDarkMode ? DarkTheme : LightTheme);
    AsyncStorage.setItem('themeMode', themeMode);
  }, [themeMode, systemColorScheme]);

  const loadThemeMode = async () => {
    try {
      const savedThemeMode = await AsyncStorage.getItem('themeMode');
      if (savedThemeMode !== null) {
        setThemeMode(savedThemeMode);
      }
    } catch (error) {
      console.error('Error loading theme mode:', error);
    }
  };

  const setThemePreference = (mode) => {
    setThemeMode(mode);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, themeMode, setThemePreference, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};