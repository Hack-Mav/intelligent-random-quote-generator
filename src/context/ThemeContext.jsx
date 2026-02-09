import React, { createContext, useContext, useState, useEffect } from 'react';

const themes = {
  light: {
    name: 'light',
    background: 'bg-gradient-to-br from-primary-50 via-white to-secondary-50',
    cardBg: 'bg-white/95 backdrop-blur-xl shadow-strong',
    text: 'text-secondary-900', // Darker text for better contrast
    textSecondary: 'text-secondary-700', // Darker secondary text
    border: 'border-secondary-300', // Darker borders
    buttonPrimary: 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white shadow-medium hover:shadow-strong transition-all duration-300',
    buttonSecondary: 'bg-gradient-to-r from-secondary-100 to-secondary-200 hover:from-secondary-200 hover:to-secondary-300 text-secondary-800 border border-secondary-400 shadow-soft hover:shadow-medium transition-all duration-300', // Darker text and borders
    shadow: 'shadow-strong shadow-secondary-900/10'
  },
  dark: {
    name: 'dark',
    background: 'bg-gradient-to-br from-secondary-950 via-secondary-900 to-primary-950',
    cardBg: 'bg-secondary-900/95 backdrop-blur-xl shadow-strong',
    text: 'text-secondary-100', // Lighter text for better contrast
    textSecondary: 'text-secondary-300', // Lighter secondary text
    border: 'border-secondary-600', // Lighter borders
    buttonPrimary: 'bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white shadow-medium hover:shadow-strong transition-all duration-300', // Lighter accent colors
    buttonSecondary: 'bg-gradient-to-r from-secondary-700 to-secondary-600 hover:from-secondary-600 hover:to-secondary-500 text-secondary-100 border border-secondary-500 shadow-soft hover:shadow-medium transition-all duration-300', // Lighter text and borders
    shadow: 'shadow-strong shadow-accent-400/20'
  },
  gradient: {
    name: 'gradient',
    background: 'bg-gradient-to-br from-accent-600 via-primary-700 to-secondary-800',
    cardBg: 'bg-white/98 backdrop-blur-xl shadow-strong', // Higher opacity for better contrast
    text: 'text-secondary-900', // Darker text
    textSecondary: 'text-secondary-700', // Darker secondary text
    border: 'border-white/50', // More visible borders
    buttonPrimary: 'bg-gradient-to-r from-accent-600 to-accent-700 hover:from-accent-700 hover:to-accent-800 text-white shadow-medium hover:shadow-strong transition-all duration-300',
    buttonSecondary: 'bg-gradient-to-r from-white/95 to-white/90 hover:from-white hover:to-white/98 text-secondary-800 border border-secondary-300 shadow-soft hover:shadow-medium transition-all duration-300', // Darker text and borders
    shadow: 'shadow-strong shadow-accent-500/30'
  },
  glassmorphism: {
    name: 'glassmorphism',
    background: 'bg-gradient-to-br from-primary-600 via-accent-600 to-secondary-800',
    cardBg: 'bg-white/30 backdrop-blur-2xl shadow-strong border border-white/40', // Higher opacity and visible border
    text: 'text-white', // White text for maximum contrast
    textSecondary: 'text-white/95', // Higher opacity secondary text
    border: 'border-white/50', // More visible borders
    buttonPrimary: 'bg-white/90 hover:bg-white/95 backdrop-blur-xl text-secondary-900 border border-white/60 shadow-medium hover:shadow-strong transition-all duration-300', // Dark text on light background
    buttonSecondary: 'bg-white/25 hover:bg-white/35 backdrop-blur-xl text-white border border-white/50 shadow-soft hover:shadow-medium transition-all duration-300',
    shadow: 'shadow-strong shadow-white/40'
  }
};

const ThemeContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState(() => {
    const saved = localStorage.getItem('selected-theme');
    return saved && themes[saved] ? saved : 'light';
  });

  const theme = themes[currentTheme];

  const switchTheme = (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
      localStorage.setItem('selected-theme', themeName);
    }
  };

  const toggleTheme = () => {
    const themeNames = Object.keys(themes);
    const currentIndex = themeNames.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themeNames.length;
    switchTheme(themeNames[nextIndex]);
  };

  const nextTheme = () => {
    const themeNames = Object.keys(themes);
    const currentIndex = themeNames.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themeNames.length;
    switchTheme(themeNames[nextIndex]);
  };

  useEffect(() => {
    localStorage.setItem('selected-theme', currentTheme);
  }, [currentTheme]);

  const value = {
    currentTheme,
    theme,
    themes: Object.keys(themes),
    switchTheme,
    nextTheme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      <div className={`min-h-screen transition-all duration-500 ${theme.background}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
