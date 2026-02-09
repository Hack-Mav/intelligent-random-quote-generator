import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getFavorites, removeFavorite } from '../services/StorageService';
import { useTheme } from '../context/ThemeContext';
import { useToast } from './Toast';
import { handleError } from '../utils/errorHandler';
import { useKeyboardAnnouncements } from '../utils/useKeyboardNavigation';

const FavoritesList = React.memo(({ onBack, onSelectQuote }) => {
  const [favorites, setFavorites] = useState(getFavorites());
  const [removingId, setRemovingId] = useState(null);
  const { theme } = useTheme();
  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();

  // Refresh favorites from storage - currently unused but kept for future features
  // const refreshFavorites = useCallback(() => {
  //   setFavorites(getFavorites());
  // }, []);

  // Handle removing a favorite
  const handleRemoveFavorite = useCallback(async (favorite, event) => {
    // Stop event propagation to prevent quote selection
    event.stopPropagation();
    
    setRemovingId(favorite.id || `${favorite.quote}-${favorite.author}`);
    
    try {
      const success = removeFavorite(favorite);
      if (success) {
        // Update local state
        setFavorites(prev => prev.filter(fav => 
          !(fav.quote === favorite.quote && fav.author === favorite.author)
        ));
        
        toast.info('Quote removed from favorites');
        announce('Quote removed from favorites');
      } else {
        toast.error('Failed to remove favorite');
        announce('Failed to remove favorite');
      }
    } catch (error) {
      handleError(error, toast, { operation: 'removeFavorite' });
      toast.error('Failed to remove favorite');
    } finally {
      setRemovingId(null);
    }
  }, [toast, announce]);

  // Handle selecting a favorite quote
  const handleSelectQuote = useCallback((favorite) => {
    if (onSelectQuote) {
      onSelectQuote(favorite);
      announce(`Selected quote: ${favorite.quote.substring(0, 50)}...`);
    }
  }, [onSelectQuote, announce]);

  // Format timestamp for display
  const formatDate = useCallback((timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch {
      return 'Unknown date';
    }
  }, []);

  // Sort favorites by timestamp (newest first)
  const sortedFavorites = useMemo(() => {
    return [...favorites].sort((a, b) => {
      const dateA = new Date(a.timestamp || 0);
      const dateB = new Date(b.timestamp || 0);
      return dateB - dateA;
    });
  }, [favorites]);

  // Empty state component
  const EmptyState = () => (
    <motion.div
      className="text-center py-16 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="text-6xl mb-6"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        aria-hidden="true"
      >
        🤍
      </motion.div>
      
      <motion.h2
        className={`text-2xl sm:text-3xl font-bold ${theme.text} mb-4`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        No Favorites Yet
      </motion.h2>
      
      <motion.p
        className={`${theme.textSecondary} text-lg max-w-md mx-auto mb-8 leading-relaxed`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Start building your collection of inspiring quotes! Click the heart icon on any quote to add it to your favorites.
      </motion.p>
      
      <motion.button
        onClick={onBack}
        className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${theme.buttonPrimary} min-h-[44px]`}
        whileHover={{ scale: 1.02, y: -1 }}
        whileTap={{ scale: 0.98 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        aria-label="Go back to quote generator"
      >
        <span className="flex items-center gap-2">
          <span aria-hidden="true">🔄</span>
          Discover Quotes
        </span>
      </motion.button>
    </motion.div>
  );

  // Favorite item component
  const FavoriteItem = React.memo(({ favorite, index }) => (
    <motion.div
      className={`${theme.cardBg} rounded-xl p-4 sm:p-6 cursor-pointer transition-all duration-200 relative group ${theme.shadow}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ 
        scale: 1.02, 
        y: -2,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
      onClick={() => handleSelectQuote(favorite)}
      role="button"
      tabIndex={0}
      aria-label={`Quote: ${favorite.quote.substring(0, 50)}... by ${favorite.author}. Press Enter or click to select, Delete to remove.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          handleSelectQuote(favorite);
        } else if (e.key === 'Delete') {
          handleRemoveFavorite(favorite, e);
        }
      }}
    >
      {/* Remove button */}
      <motion.button
        onClick={(e) => handleRemoveFavorite(favorite, e)}
        className={`absolute top-2 right-2 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${theme.buttonSecondary} hover:bg-red-500 hover:text-white`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Remove from favorites"
        title="Remove from favorites"
        disabled={removingId === (favorite.id || `${favorite.quote}-${favorite.author}`)}
      >
        {removingId === (favorite.id || `${favorite.quote}-${favorite.author}`) ? (
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            aria-hidden="true"
          >
            🔄
          </motion.span>
        ) : (
          <span aria-hidden="true">❌</span>
        )}
      </motion.button>

      {/* Quote content */}
      <div className="mb-3 pr-8">
        <blockquote className={`${theme.text} text-base sm:text-lg font-medium leading-relaxed`}>
          "{favorite.quote}"
        </blockquote>
      </div>

      {/* Author and timestamp */}
      <div className={`flex justify-between items-center ${theme.textSecondary} text-sm`}>
        <cite className="font-medium not-italic">
          — {favorite.author}
        </cite>
        <time 
          dateTime={favorite.timestamp}
          className="text-xs opacity-75"
        >
          {formatDate(favorite.timestamp)}
        </time>
      </div>

      {/* Hover indicator */}
      <motion.div
        className={`absolute inset-0 rounded-xl border-2 ${theme.border} opacity-0 group-hover:opacity-100 pointer-events-none`}
        initial={{ scale: 0.95 }}
        whileHover={{ scale: 1 }}
      />
    </motion.div>
  ));

  FavoriteItem.displayName = 'FavoriteItem';

  if (favorites.length === 0) {
    return (
      <main 
        className="min-h-screen py-8 px-4 sm:py-10 sm:px-6 md:py-12 md:px-8 lg:py-16 lg:px-12"
        role="main"
        aria-label="Favorites List"
      >
        <div className="max-w-4xl mx-auto w-full">
          {/* Header with back button */}
          <motion.div
            className="flex items-center justify-between mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.button
              onClick={onBack}
              className={`p-3 rounded-xl ${theme.buttonSecondary} transition-all duration-200`}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Go back to quote generator"
            >
              <span className="flex items-center gap-2">
                <span aria-hidden="true">←</span>
                Back
              </span>
            </motion.button>

            <motion.h1
              className={`text-3xl sm:text-4xl font-bold ${theme.text} flex items-center gap-3`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <span aria-hidden="true">❤️</span>
              My Favorites
            </motion.h1>

            <div className="w-10" /> {/* Spacer for centering */}
          </motion.div>

          {/* Empty state */}
          <EmptyState />
        </div>
      </main>
    );
  }

  return (
    <main 
      className="min-h-screen py-8 px-4 sm:py-10 sm:px-6 md:py-12 md:px-8 lg:py-16 lg:px-12"
      role="main"
      aria-label="Favorites List"
    >
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <motion.header
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.button
            onClick={onBack}
            className={`p-3 rounded-xl ${theme.buttonSecondary} transition-all duration-200`}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            aria-label="Go back to quote generator"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden="true">←</span>
              Back
            </span>
          </motion.button>

          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className={`text-3xl sm:text-4xl font-bold ${theme.text} flex items-center gap-3 justify-center`}>
              <span aria-hidden="true">❤️</span>
              My Favorites
            </h1>
            <motion.p
              className={`${theme.textSecondary} mt-2`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {favorites.length} {favorites.length === 1 ? 'Quote' : 'Quotes'} Saved
            </motion.p>
          </motion.div>

          <div className="w-10" /> {/* Spacer for centering */}
        </motion.header>

        {/* Favorites list */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <AnimatePresence>
            {sortedFavorites.map((favorite, index) => (
              <FavoriteItem
                key={`${favorite.quote}-${favorite.author}-${favorite.timestamp || index}`}
                favorite={favorite}
                index={index}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Instructions */}
        <motion.div
          className={`mt-8 p-4 rounded-xl ${theme.name === 'glassmorphism' ? 'bg-white/10' : theme.name === 'gradient' ? 'bg-white/60' : theme.name === 'dark' ? 'bg-secondary-700/40' : 'bg-secondary-50/80'} backdrop-blur-sm text-center`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className={`${theme.textSecondary} text-sm`}>
            <span className="font-medium">Tips:</span> Click any quote to load it, or hover and click ❌ to remove. Press Enter to select or Delete to remove when focused.
          </p>
        </motion.div>
      </div>
    </main>
  );
});

FavoritesList.displayName = 'FavoritesList';

export default FavoritesList;
