import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { interpretQuote } from '../services/InterpretationEngine';
import { getUsage } from '../services/UsageEngine';
import { saveFavorite, removeFavorite, isFavorite } from '../services/StorageService';
import { useTheme } from '../context/ThemeContext';
import { useToast } from './Toast';
import { handleError, ErrorTypes } from '../utils/errorHandler';
import { useKeyboardNavigation, useKeyboardAnnouncements } from '../utils/useKeyboardNavigation';

const QuoteCard = React.memo(({ quote, onNewQuote, isLoading }) => {
  const [isLiked, setIsLiked] = useState(() => isFavorite(quote));
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const [usageIndex, setUsageIndex] = useState(0);
  const { theme } = useTheme();
  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();

  const handleCopy = useCallback(async () => {
    try {
      const textToCopy = `"${quote.quote}" - ${quote.author}`;
      await navigator.clipboard.writeText(textToCopy);
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
      toast.success('Quote copied to clipboard!');
      announce('Quote copied to clipboard');
    } catch (error) {
      handleError(error, toast, { operation: 'copyQuote', quoteId: quote.quote });
      toast.error('Failed to copy quote');
    }
  }, [quote.quote, quote.author, toast, announce]);

  const handleShare = useCallback(async () => {
    try {
      const textToShare = `"${quote.quote}" - ${quote.author}`;
      if (navigator.share) {
        await navigator.share({
          title: 'Inspirational Quote',
          text: textToShare,
        });
        toast.success('Quote shared successfully!');
        announce('Quote shared successfully');
      } else {
        handleCopy();
      }
    } catch (error) {
      // Don't show error for user cancellation
      if (error.name !== 'AbortError') {
        handleError(error, toast, { operation: 'shareQuote', quoteId: quote.quote });
        toast.error('Failed to share quote');
      }
    }
  }, [quote.quote, quote.author, toast, announce, handleCopy]);

  const handleFavorite = useCallback(() => {
    try {
      if (isLiked) {
        removeFavorite(quote);
        setIsLiked(false);
        toast.info('Quote removed from favorites');
        announce('Quote removed from favorites');
      } else {
        saveFavorite(quote);
        setIsLiked(true);
        toast.success('Quote added to favorites!');
        announce('Quote added to favorites');
      }
    } catch (error) {
      handleError(error, toast, { operation: 'favoriteQuote', quoteId: quote.quote });
      toast.error('Failed to toggle favorite');
      // If it's a storage error, provide more specific guidance
      if (error.type === ErrorTypes.STORAGE_ERROR) {
        toast.warning('Storage is full. Consider clearing some old favorites to save new ones.');
      }
    }
  }, [isLiked, quote, toast, announce]);

  const getMultipleUsageSuggestions = useCallback((quoteText) => {
    const suggestions = [];
    for (let i = 0; i < 5; i++) {
      suggestions.push(getUsage(quoteText));
    }
    return [...new Set(suggestions)]; // Remove duplicates
  }, []);

  const interpretationResult = useMemo(() => interpretQuote(quote.quote), [quote.quote]);
  const interpretation = useMemo(() => typeof interpretationResult === 'string' 
    ? interpretationResult 
    : interpretationResult.interpretation, [interpretationResult]);
  const confidence = useMemo(() => typeof interpretationResult === 'object' 
    ? interpretationResult.confidence 
    : null, [interpretationResult]);
  const interpretationTheme = useMemo(() => typeof interpretationResult === 'object' 
    ? interpretationResult.theme 
    : null, [interpretationResult]);
  const usageSuggestions = useMemo(() => getMultipleUsageSuggestions(quote.quote), [quote.quote, getMultipleUsageSuggestions]);
  const currentUsage = useMemo(() => usageSuggestions[usageIndex], [usageSuggestions, usageIndex]);

  const handleToggleUsage = useCallback(() => {
    setUsageIndex((prev) => (prev + 1) % usageSuggestions.length);
    announce('New usage suggestion loaded');
  }, [usageSuggestions.length, announce]);

  // Keyboard navigation for quote card actions
  const keyboardActions = useMemo(() => [
    {
      key: 'c',
      handler: handleCopy,
      description: 'Copy quote'
    },
    {
      key: 's',
      handler: handleShare,
      description: 'Share quote'
    },
    {
      key: 'f',
      handler: handleFavorite,
      description: 'Toggle favorite'
    },
    {
      key: 'u',
      handler: handleToggleUsage,
      description: 'Get new usage suggestion'
    },
    {
      key: 'space',
      handler: () => {
        if (!isLoading) {
          onNewQuote();
          announce('Loading new quote');
        }
      },
      description: 'Load new quote'
    }
  ], [handleCopy, handleShare, handleFavorite, handleToggleUsage, isLoading, onNewQuote, announce]);

  useKeyboardNavigation({ 
    actions: keyboardActions, 
    enabled: true,
    scope: 'component'
  });

  return (
    <article
      className={`${theme.cardBg} rounded-2xl ${theme.shadow} p-4 sm:p-6 md:p-8 lg:p-10 max-w-4xl mx-auto transition-all duration-500 relative overflow-hidden w-full`}
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
      whileHover={{ 
        scale: 1.01, 
        transition: { duration: 0.2, type: "spring", stiffness: 400 }
      }}
      role="article"
      aria-labelledby="quote-content"
      aria-describedby="quote-author interpretation-section usage-section"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      {/* Quote Icon */}
      <motion.div 
        className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4 opacity-20 select-none text-display"
        initial={{ rotate: 0 }}
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        "
      </motion.div>

      {/* Quote Content */}
      <motion.div className="mb-8 text-center relative z-10">
        <motion.blockquote 
          id="quote-content"
          className={`text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold ${theme.text} leading-tight mb-6 px-2 sm:px-4 text-display`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          aria-label={`Quote: ${quote.quote}`}
        >
          "{quote.quote}"
        </motion.blockquote>
        <motion.cite 
          id="quote-author"
          className={`text-base sm:text-lg md:text-xl lg:text-2xl ${theme.textSecondary} not-italic font-medium text-body`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          aria-label={`Author: ${quote.author}`}
        >
          — {quote.author}
        </motion.cite>
      </motion.div>

      {/* Divider */}
      <motion.div 
        className={`border-t ${theme.border} mb-8`}
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ delay: 0.4, duration: 0.6 }}
      />

      {/* Interpretation and Usage Sections */}
      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        role="complementary"
        aria-label="Quote analysis and usage suggestions"
      >
        <section 
          id="interpretation-section"
          className={`p-3 sm:p-4 rounded-xl ${theme.name === 'glassmorphism' ? 'bg-white/10' : theme.name === 'gradient' ? 'bg-white/60' : theme.name === 'dark' ? 'bg-secondary-700/40' : 'bg-secondary-50/80'} backdrop-blur-sm`}
          aria-labelledby="interpretation-heading"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 
              id="interpretation-heading"
              className={`text-sm font-bold ${theme.textSecondary} uppercase tracking-wider mb-3 flex items-center gap-2 text-body`}
            >
              <span className="text-lg" aria-hidden="true">💭</span>
              Interpretation
            </h3>
            {confidence && (
              <div className="flex items-center gap-2" aria-label={`Confidence: ${Math.round(confidence * 100)}%, Theme: ${interpretationTheme}`}>
                <span className={`text-xs px-2 py-1 rounded-md ${theme.buttonSecondary} text-body`}>
                  {Math.round(confidence * 100)}% confidence
                </span>
                {interpretationTheme && (
                  <span className={`text-xs px-2 py-1 rounded-md ${theme.buttonPrimary} text-body`}>
                    {interpretationTheme}
                  </span>
                )}
              </div>
            )}
          </div>
          <p className={`${theme.text} leading-relaxed text-sm sm:text-base text-body`} aria-label={`Interpretation: ${interpretation}`}>{interpretation}</p>
        </section>
        
        <section 
          id="usage-section"
          className={`p-3 sm:p-4 rounded-xl ${theme.name === 'glassmorphism' ? 'bg-white/10' : theme.name === 'gradient' ? 'bg-white/60' : theme.name === 'dark' ? 'bg-secondary-700/40' : 'bg-secondary-50/80'} backdrop-blur-sm`}
          aria-labelledby="usage-heading"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 
              id="usage-heading"
              className={`text-sm font-bold ${theme.textSecondary} uppercase tracking-wider flex items-center gap-2 text-body`}
            >
              <span className="text-lg" aria-hidden="true">🎯</span>
              Usage Suggestion
            </h3>
            {usageSuggestions.length > 1 && (
              <motion.button
                onClick={handleToggleUsage}
                className={`text-xs px-2 py-1 rounded-md ${theme.buttonSecondary} transition-all duration-200`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Get another usage suggestion"
                title="Get another suggestion"
              >
                <span className="mr-1" aria-hidden="true">🔄</span>
                New Suggestion
              </motion.button>
            )}
          </div>
          <motion.p 
            key={usageIndex}
            className={`${theme.text} leading-relaxed text-sm sm:text-base text-body`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            aria-label={`Usage suggestion: ${currentUsage}`}
          >
            {currentUsage}
          </motion.p>
        </section>
      </motion.div>

      {/* Action Buttons */}
      <motion.div 
        className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        role="toolbar"
        aria-label="Quote actions"
      >
        <motion.button
          onClick={onNewQuote}
          disabled={isLoading}
          className={`px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6 rounded-xl font-semibold transition-all duration-200 touch-manipulation ${theme.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base md:text-lg min-h-[44px] min-w-[120px] w-full sm:w-auto`}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          aria-label="Generate a new quote"
          aria-describedby={isLoading ? "loading-status" : null}
        >
          {isLoading ? (
            <span className="flex items-center gap-2" id="loading-status">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="inline-block"
                aria-hidden="true"
              >
                🔄
              </motion.span>
              Loading...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <span aria-hidden="true">🔄</span>
              New Quote
            </span>
          )}
        </motion.button>

        <motion.button
          onClick={handleCopy}
          className={`px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6 rounded-xl font-semibold transition-all duration-200 touch-manipulation ${theme.buttonSecondary} text-sm sm:text-base md:text-lg relative min-h-[44px] min-w-[120px] w-full sm:w-auto`}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          aria-label={`Copy quote: ${quote.quote} by ${quote.author}`}
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden="true">{showCopySuccess ? '✅' : '📋'}</span>
            {showCopySuccess ? 'Copied!' : 'Copy'}
          </span>
        </motion.button>

        {navigator.share && (
          <motion.button
            onClick={handleShare}
            className={`px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6 rounded-xl font-semibold transition-all duration-200 touch-manipulation ${theme.buttonSecondary} text-sm sm:text-base md:text-lg min-h-[44px] min-w-[120px] w-full sm:w-auto`}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            aria-label={`Share quote: ${quote.quote} by ${quote.author}`}
          >
            <span className="flex items-center gap-2">
              <span aria-hidden="true">📤</span>
              Share
            </span>
          </motion.button>
        )}

        <motion.button
          onClick={handleFavorite}
          className={`px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6 rounded-xl font-semibold transition-all duration-200 touch-manipulation text-sm sm:text-base md:text-lg min-h-[44px] min-w-[120px] w-full sm:w-auto ${
            isLiked 
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-medium hover:shadow-strong' 
              : theme.buttonSecondary
          }`}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          aria-label={isLiked ? `Remove quote from favorites: ${quote.quote}` : `Add quote to favorites: ${quote.quote}`}
          aria-pressed={isLiked}
        >
          <span className="flex items-center gap-2">
            <span aria-hidden="true">{isLiked ? '❤️' : '🤍'}</span>
            {isLiked ? 'Liked' : 'Like'}
          </span>
        </motion.button>
      </motion.div>
    </article>
  );
});

QuoteCard.displayName = 'QuoteCard';

export default QuoteCard;
