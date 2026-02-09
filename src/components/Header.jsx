import React, { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { getFavorites } from '../services/StorageService';

const Header = React.memo(({ onToggleFavorites, showFavorites }) => {
  const { theme, currentTheme, themes, switchTheme } = useTheme();
  const favoritesCount = useMemo(() => getFavorites().length, []);

  const handleThemeSelect = useCallback((themeName) => {
    switchTheme(themeName);
  }, [switchTheme]);

  const themeButtons = useMemo(() => themes.map((themeName) => {
    const icons = {
      light: '☀️',
      dark: '🌙',
      gradient: '🌈',
      glassmorphism: '✨'
    };
    const isActive = currentTheme === themeName;
    
    return (
      <motion.button
        key={themeName}
        onClick={() => handleThemeSelect(themeName)}
        className={`px-3 py-2 sm:px-4 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition-all duration-200 touch-manipulation min-h-[44px] ${
          isActive 
            ? theme.buttonPrimary 
            : theme.buttonSecondary
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        title={`Switch to ${themeName} theme`}
        aria-label={`Switch to ${themeName} theme${isActive ? ' (currently selected)' : ''}`}
        aria-pressed={isActive}
      >
        <span className="mr-1" aria-hidden="true">{icons[themeName]}</span>
        <span className="capitalize">{themeName}</span>
      </motion.button>
    );
  }), [themes, currentTheme, theme.buttonPrimary, theme.buttonSecondary, handleThemeSelect]);

  return (
    <motion.header 
      className="text-center mb-8 sm:mb-10 md:mb-12 lg:mb-16 px-4 sm:px-6"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      role="banner"
    >
      <div className="flex flex-col items-center gap-6">
        {/* Logo Placeholder */}
        <motion.div
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold shadow-lg"
          initial={{ rotate: -180, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 200, damping: 15 }}
          whileHover={{ rotate: 5, scale: 1.1 }}
          role="img"
          aria-label="Intelligent Quote Generator Logo - IQ"
          tabIndex="0"
        >
          IQ
        </motion.div>

        {/* Main Title */}
        <motion.h1 
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl text-display mb-4 sm:mb-6 leading-tight px-2"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
          id="main-title"
        >
          <span className="inline-block gradient-text">
            Intelligent Quote
          </span>
          <br />
          <span className="inline-block gradient-text">
            Generator
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
          className={`${theme.textSecondary} text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-medium text-body px-4`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          aria-describedby="main-title"
        >
          Discover wisdom, find inspiration, share motivation
        </motion.p>

        {/* Theme Selector */}
        <motion.nav
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          role="navigation"
          aria-label="Theme selection"
        >
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Theme options">
            {themeButtons}
          </div>
          <motion.div
            className={`text-sm ${theme.textSecondary} opacity-80 font-medium text-body`}
            role="status"
            aria-live="polite"
          >
            Current theme: <span className="font-bold capitalize">{currentTheme}</span>
          </motion.div>
        </motion.nav>

        {/* Favorites Toggle Button */}
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <motion.button
            onClick={onToggleFavorites}
            className={`px-4 py-3 rounded-xl font-semibold transition-all duration-200 touch-manipulation min-h-[44px] flex items-center gap-2 ${
              showFavorites 
                ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-medium hover:shadow-strong' 
                : theme.buttonPrimary
            }`}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            aria-label={showFavorites ? "View quote generator" : "View my favorites"}
            aria-pressed={showFavorites}
          >
            <span className="relative" aria-hidden="true">
              ❤️
              {favoritesCount > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15 }}
                >
                  {favoritesCount > 99 ? '99+' : favoritesCount}
                </motion.span>
              )}
            </span>
            <span>{showFavorites ? 'Back to Quotes' : 'My Favorites'}</span>
          </motion.button>
          {favoritesCount > 0 && (
            <motion.div
              className={`text-sm ${theme.textSecondary} opacity-80 font-medium text-body`}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.3 }}
            >
              {favoritesCount} {favoritesCount === 1 ? 'favorite' : 'favorites'} saved
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.header>
  );
});

Header.displayName = 'Header';

export default Header;
