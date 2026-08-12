import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getFavorites, removeFavorite } from '../services/StorageService';
import { useToast } from './Toast';
import { handleError } from '../utils/errorHandler';
import { useKeyboardAnnouncements } from '../utils/useKeyboardNavigation';

const FavoritesList = React.memo(({ onBack, onSelectQuote }) => {
  const [favorites, setFavorites] = useState(getFavorites());
  const [removingId, setRemovingId] = useState(null);
  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();

  const handleRemoveFavorite = useCallback(async (favorite, event) => {
    event.stopPropagation();
    const id = favorite.id || `${favorite.quote}-${favorite.author}`;
    setRemovingId(id);

    try {
      const success = removeFavorite(favorite);
      if (success) {
        setFavorites((prev) => prev.filter((fav) => !(fav.quote === favorite.quote && fav.author === favorite.author)));
        toast.info('Quote removed from favorites');
        announce('Quote removed from favorites');
      } else {
        toast.error('Failed to remove favorite');
      }
    } catch (error) {
      handleError(error, toast, { operation: 'removeFavorite' });
      toast.error('Failed to remove favorite');
    } finally {
      setRemovingId(null);
    }
  }, [toast, announce]);

  const handleSelectQuote = useCallback((favorite) => {
    if (onSelectQuote) {
      onSelectQuote(favorite);
      announce(`Selected quote: ${favorite.quote.substring(0, 50)}...`);
    }
  }, [onSelectQuote, announce]);

  const formatDate = useCallback((timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Unknown date';
    }
  }, []);

  const sortedFavorites = useMemo(() => {
    return [...favorites].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  }, [favorites]);

  const EmptyState = () => (
    <motion.div
      className="flex flex-col items-center justify-center py-20 px-6 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10">
        <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </div>
      <h2 className="text-2xl font-bold text-slate-200 mb-3">No Favorites Yet</h2>
      <p className="text-slate-400 max-w-[320px] leading-relaxed mb-8">
        Save quotes you love by tapping the heart, and they’ll appear here.
      </p>
      <motion.button
        onClick={onBack}
        className="button-primary px-6 py-3 rounded-xl font-semibold"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
      >
        Discover Quotes
      </motion.button>
    </motion.div>
  );

  const FavoriteItem = React.memo(({ favorite, index }) => (
    <motion.div
      className="group relative p-4 sm:p-5 rounded-2xl glass-panel hover:border-violet-500/30 hover:bg-slate-800/40 transition-all duration-200 cursor-pointer"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={() => handleSelectQuote(favorite)}
      role="button"
      tabIndex={0}
      aria-label={`Quote: ${favorite.quote.substring(0, 50)}... by ${favorite.author}`}
      onKeyDown={(e) => e.key === 'Enter' && handleSelectQuote(favorite)}
    >
      <motion.button
        onClick={(e) => handleRemoveFavorite(favorite, e)}
        className="absolute top-3 right-3 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/5"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Remove from favorites"
        disabled={removingId === (favorite.id || `${favorite.quote}-${favorite.author}`)}
        type="button"
      >
        {removingId === (favorite.id || `${favorite.quote}-${favorite.author}`) ? (
          <span className="inline-block w-4 h-4 border-2 border-slate-500 border-t-slate-200 rounded-full animate-spin" />
        ) : (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
      </motion.button>

      <blockquote className="text-slate-200 text-base sm:text-lg font-medium leading-relaxed pr-10 mb-3">
        “{favorite.quote}”
      </blockquote>
      <div className="flex justify-between items-center text-slate-500 text-sm">
        <cite className="not-italic font-medium text-slate-400">— {favorite.author}</cite>
        <time dateTime={favorite.timestamp} className="text-xs">
          {formatDate(favorite.timestamp)}
        </time>
      </div>
    </motion.div>
  ));

  FavoriteItem.displayName = 'FavoriteItem';

  return (
    <div className="h-full w-full bg-[#05070c]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col">
      <header className="flex items-center justify-between p-5 sm:p-6 border-b border-white/10">
        <motion.button
          onClick={onBack}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          whileHover={{ x: -2 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Go back to quote generator"
          type="button"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </motion.button>
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100">Favorites</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {favorites.length} {favorites.length === 1 ? 'quote' : 'quotes'} saved
          </p>
        </div>
        <div className="w-10" />
      </header>

      <section className="flex-1 overflow-y-auto p-5 sm:p-6" aria-label="Favorites List">
        {favorites.length === 0 ? (
          <EmptyState />
        ) : (
          <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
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
        )}
      </section>
    </div>
  );
});

FavoritesList.displayName = 'FavoritesList';

export default FavoritesList;
