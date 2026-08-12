import React, { createContext, useContext, useState, useEffect } from 'react';

const cinematicTheme = {
  name: 'cinematic',
  background: 'bg-transparent',
  cardBg: 'card-base',
  text: 'text-slate-100',
  textPrimary: 'text-white',
  textSecondary: 'text-slate-400',
  border: 'border-white/10',
  cardBackground: 'card-base',
  buttonPrimary: 'button-primary',
  buttonSecondary: 'button-secondary',
  shadow: 'shadow-2xl'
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
  const [currentTheme, setCurrentTheme] = useState('cinematic');

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const theme = cinematicTheme;

  const value = {
    currentTheme,
    theme,
    themes: ['cinematic'],
    switchTheme: setCurrentTheme,
    nextTheme: () => {},
    toggleTheme: () => {}
  };

  return (
    <ThemeContext.Provider value={value}>
      <div className={`min-h-screen transition-all duration-700 ${theme.background}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
