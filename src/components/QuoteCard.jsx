import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { isFavorite } from '../services/StorageService';
import { useToast } from './Toast';
import { useKeyboardAnnouncements } from '../utils/useKeyboardNavigation';

const QuoteCard = React.memo(({
  quote,
  onNewQuote,
  isLoading = false,
  onCopy = () => {},
  onShare = () => {},
  onFavorite = () => {},
  isLiked: isLikedProp,
  interpretation = '',
  confidence = null,
  interpretationTheme = null,
  currentUsage = '',
  usageSuggestions = [],
  onToggleUsage = () => {}
}) => {
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const isLiked = isLikedProp ?? isFavorite(quote);
  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();

  const handleCopy = useCallback(async () => {
    try {
      await onCopy();
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
    } catch {
      toast.error('Failed to copy quote');
    }
  }, [onCopy, toast]);

  const handleShare = useCallback(async () => {
    try {
      await onShare();
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast.error('Failed to share quote');
      }
    }
  }, [onShare, toast]);

  const handleFavorite = useCallback(() => {
    onFavorite();
    announce(isLiked ? 'Quote removed from favorites' : 'Quote added to favorites');
  }, [onFavorite, isLiked, announce]);

  const hasMultipleUsages = useMemo(() => usageSuggestions.length > 1, [usageSuggestions]);

  const confidenceLevel = useMemo(() => {
    if (confidence === null || confidence === undefined) return null;
    if (confidence >= 0.85) return { label: 'High confidence', width: '100%', color: 'bg-emerald-400' };
    if (confidence >= 0.6) return { label: 'Moderate confidence', width: '65%', color: 'bg-blue-400' };
    return { label: 'Exploratory', width: '35%', color: 'bg-amber-400' };
  }, [confidence]);

  return (
    <motion.article
      className="card-base p-6 sm:p-10 lg:p-14 w-full"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, type: 'spring', stiffness: 120 }}
      role="article"
      aria-labelledby="quote-content"
      aria-describedby="quote-author interpretation-section usage-section"
    >
      <div className="text-center mb-8 sm:mb-10">
        {interpretationTheme && (
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.4 }}
          >
            <span className="chip chip-accent" aria-label={`Quote theme: ${interpretationTheme}`}>
              <span aria-hidden="true">✦</span>
              {interpretationTheme}
            </span>
          </motion.div>
        )}

        <motion.blockquote
          id="quote-content"
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-slate-100 leading-[1.1] text-balance mb-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          &ldquo;{quote.quote}&rdquo;
        </motion.blockquote>

        <motion.cite
          id="quote-author"
          className="block text-lg sm:text-xl md:text-2xl text-slate-400 not-italic font-medium tracking-wide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          — {quote.author}
        </motion.cite>
      </div>

      <motion.div
        className="my-8 sm:my-10 h-px w-full bg-gradient-to-r from-transparent via-violet-500/40 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      />

      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        role="complementary"
        aria-label="Quote analysis"
      >
        <section
          id="interpretation-section"
          className="glass-panel p-5 sm:p-6 text-left"
          aria-labelledby="interpretation-heading"
        >
          <div className="flex flex-wrap items-start justify-between mb-3 gap-4">
            <h3
              id="interpretation-heading"
              className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2"
            >
              <span className="text-violet-400" aria-hidden="true">✦</span>
              Interpretation
            </h3>
            {confidenceLevel && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="sr-only">Confidence: {confidenceLevel.label}</span>
                <span aria-hidden="true" className="text-slate-400">{confidenceLevel.label}</span>
                <div className="w-16 h-1.5 rounded-full bg-slate-700/50 overflow-hidden" aria-hidden="true">
                  <div className={`h-full ${confidenceLevel.color} rounded-full`} style={{ width: confidenceLevel.width }} />
                </div>
              </div>
            )}
          </div>
          <p className="text-slate-300 leading-relaxed text-base sm:text-lg">{interpretation}</p>
        </section>

        <section
          id="usage-section"
          className="glass-panel p-5 sm:p-6 text-left"
          aria-labelledby="usage-heading"
        >
          <div className="flex flex-wrap items-start justify-between mb-3 gap-2">
            <h3
              id="usage-heading"
              className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2"
            >
              <span className="text-blue-400" aria-hidden="true">→</span>
              Usage Suggestion
            </h3>
            {hasMultipleUsages && (
              <motion.button
                onClick={onToggleUsage}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                aria-label="Get another usage suggestion"
              >
                New Suggestion
              </motion.button>
            )}
          </div>
          <motion.p
            key={currentUsage}
            className="text-slate-300 leading-relaxed text-base sm:text-lg"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {currentUsage}
          </motion.p>
        </section>
      </motion.div>

      <motion.div
        className="flex flex-wrap gap-3 justify-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        role="toolbar"
        aria-label="Quote actions"
      >
        <motion.button
          onClick={onNewQuote}
          disabled={isLoading}
          className="button-primary px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base disabled:opacity-40 disabled:cursor-not-allowed"
          whileHover={isLoading ? {} : { y: -2, scale: 1.02 }}
          whileTap={isLoading ? {} : { scale: 0.98 }}
          type="button"
          aria-label="Generate a new quote"
        >
          {isLoading ? 'Loading...' : 'New Quote'}
        </motion.button>

        <motion.button
          onClick={handleCopy}
          className="button-secondary px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          aria-label={`Copy quote: ${quote.quote} by ${quote.author}`}
        >
          {showCopySuccess ? 'Copied!' : 'Copy'}
        </motion.button>

        <motion.button
          onClick={handleShare}
          className="button-secondary px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          aria-label={`Share quote: ${quote.quote} by ${quote.author}`}
        >
          Share
        </motion.button>

        <motion.button
          onClick={handleFavorite}
          className={`px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 ${
            isLiked
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'button-secondary'
          }`}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          aria-label={isLiked ? 'Remove quote from favorites' : 'Add quote to favorites'}
          aria-pressed={isLiked}
        >
          {isLiked ? 'Liked' : 'Like'}
        </motion.button>
      </motion.div>
    </motion.article>
  );
});

QuoteCard.displayName = 'QuoteCard';

export default QuoteCard;
