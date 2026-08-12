import { useState, useEffect, useCallback, useMemo, lazy, Suspense, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import Header from './components/Header';
import Loader from './components/Loader';
import ErrorBoundary from './components/ErrorBoundary';
import FloatingDock from './components/FloatingDock';
import AmbientBackground from './components/AmbientBackground';
import ShareImageCard from './components/ShareImageCard';
import { ToastProvider, useToast } from './components/Toast';
import { fetchQuote } from './services/QuoteService';
import { saveFavorite, removeFavorite, isFavorite } from './services/StorageService';
import { interpretQuote } from './services/InterpretationEngine';
import { getUsage } from './services/UsageEngine';

import { handleError } from './utils/errorHandler';
import { useKeyboardAnnouncements, useKeyboardNavigation } from './utils/useKeyboardNavigation';
import { initializeAccessibility, prefersReducedMotion } from './utils/accessibility';
import PerformanceMonitor from './utils/performanceMonitor';

import './App.css';

const QuoteCard = lazy(() => import('./components/QuoteCard'));
const FavoritesList = lazy(() => import('./components/FavoritesList'));

function AppContent() {
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [hasLoadedInitialQuote, setHasLoadedInitialQuote] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [usageIndex, setUsageIndex] = useState(0);

  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();
  const shareCardRef = useRef(null);

  const loadQuote = useCallback(async () => {
    if (isLoading) return;

    return PerformanceMonitor.measure('quoteGeneration', async () => {
      setIsLoading(true);
      setError(null);
      setUsageIndex(0);

      try {
        const newQuote = await fetchQuote({
          showToast: (message, type = 'info') => {
            if (type === 'warning') toast.warning(message);
            else if (type === 'error') toast.error(message);
            else toast.info(message);
          }
        });
        setQuote(newQuote);
        setIsLiked(newQuote ? isFavorite(newQuote) : false);
        if (newQuote) announce(`New quote loaded: ${newQuote.quote} by ${newQuote.author}`);
        if (quote) toast.success('New quote loaded!');
      } catch (err) {
        const errorInfo = handleError(err, toast, { operation: 'loadQuote' });
        setError(errorInfo.userMessage);
      } finally {
        setIsLoading(false);
      }
    });
  }, [isLoading, quote, toast, announce]);

  useEffect(() => {
    if (!hasLoadedInitialQuote) {
      loadQuote();
      setHasLoadedInitialQuote(true);
    }
  }, [loadQuote, hasLoadedInitialQuote]);

  useEffect(() => {
    initializeAccessibility();
    const monitor = PerformanceMonitor.getInstance();
    monitor.startMonitoring();
    return () => monitor.stopMonitoring();
  }, []);

  const handleToggleFavorites = useCallback(() => {
    setShowFavorites((prev) => {
      const next = !prev;
      announce(next ? 'Opening favorites drawer' : 'Closing favorites drawer');
      return next;
    });
  }, [announce]);

  const handleSelectFavoriteQuote = useCallback((favoriteQuote) => {
    setQuote(favoriteQuote);
    setIsLiked(isFavorite(favoriteQuote));
    setShowFavorites(false);
    setUsageIndex(0);
    toast.success('Favorite quote loaded!');
    announce(`Loaded favorite quote: ${favoriteQuote.quote.substring(0, 50)}...`);
  }, [toast, announce]);

  const handleCopy = useCallback(async () => {
    if (!quote) return;
    try {
      await navigator.clipboard.writeText(`"${quote.quote}" - ${quote.author}`);
      toast.success('Quote copied to clipboard!');
      announce('Quote copied to clipboard');
    } catch (error) {
      handleError(error, toast, { operation: 'copyQuote', quoteId: quote.quote });
      toast.error('Failed to copy quote');
    }
  }, [quote, toast, announce]);

  const handleShare = useCallback(async () => {
    if (!quote) return;
    const textToShare = `"${quote.quote}" - ${quote.author}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Inspirational Quote', text: textToShare });
        toast.success('Quote shared successfully!');
        announce('Quote shared successfully');
      } else {
        await handleCopy();
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        handleError(error, toast, { operation: 'shareQuote', quoteId: quote.quote });
        toast.error('Failed to share quote');
      }
    }
  }, [quote, handleCopy, toast, announce]);

  const handleFavorite = useCallback(() => {
    if (!quote) return;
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
    }
  }, [quote, isLiked, toast, announce]);

  const handleShareImage = useCallback(async () => {
    if (!shareCardRef.current) return;
    try {
      const dataUrl = await toPng(shareCardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `quote-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Quote image downloaded!');
      announce('Quote image downloaded');
    } catch (error) {
      handleError(error, toast, { operation: 'shareImage' });
      toast.error('Failed to create image');
    }
  }, [toast, announce]);

  const quoteText = quote?.quote || '';
  const interpretationResult = useMemo(() => interpretQuote(quoteText), [quoteText]);
  const interpretation = useMemo(
    () => (typeof interpretationResult === 'string' ? interpretationResult : interpretationResult.interpretation),
    [interpretationResult]
  );
  const confidence = useMemo(
    () => (typeof interpretationResult === 'object' ? interpretationResult.confidence : null),
    [interpretationResult]
  );
  const interpretationTheme = useMemo(
    () => (typeof interpretationResult === 'object' ? interpretationResult.theme : null),
    [interpretationResult]
  );

  const usageSuggestions = useMemo(() => {
    const suggestions = [];
    for (let i = 0; i < 5; i++) suggestions.push(getUsage(quoteText));
    return [...new Set(suggestions)];
  }, [quoteText]);

  useEffect(() => {
    setUsageIndex(0);
  }, [quoteText]);

  const currentUsage = useMemo(() => usageSuggestions[usageIndex], [usageSuggestions, usageIndex]);

  const handleToggleUsage = useCallback(() => {
    setUsageIndex((prev) => (prev + 1) % usageSuggestions.length);
    announce('New usage suggestion loaded');
  }, [usageSuggestions.length, announce]);

  const keyboardActions = useMemo(
    () => [
      { key: 'n', handler: () => { if (!isLoading) { loadQuote(); announce('Loading new quote'); } }, description: 'Load new quote' },
      { key: 'r', handler: () => { if (error && !isLoading) { loadQuote(); announce('Retrying quote load'); } }, description: 'Retry loading quote' },
      { key: 'f', handler: () => { handleFavorite(); }, description: 'Toggle favorite' },
      { key: 'c', handler: () => { handleCopy(); }, description: 'Copy quote' },
      { key: 's', handler: () => { handleShare(); }, description: 'Share quote' },
      { key: 'u', handler: () => { handleToggleUsage(); }, description: 'New usage suggestion' },
      { key: 'l', handler: () => { handleToggleFavorites(); }, description: 'Toggle favorites drawer' }
    ],
    [isLoading, error, loadQuote, handleFavorite, handleCopy, handleShare, handleToggleUsage, handleToggleFavorites, announce]
  );

  useKeyboardNavigation({ actions: keyboardActions, enabled: true });

  const motionProps = useMemo(
    () => (prefersReducedMotion() ? { initial: false, animate: false, transition: { duration: 0 } } : {}),
    []
  );

  return (
    <>
      <AmbientBackground />
      {quote && <ShareImageCard ref={shareCardRef} quote={quote.quote} author={quote.author} />}

      <main
        id="main-content"
        className="relative z-10 min-h-screen flex flex-col px-4 sm:px-6 lg:px-8 pb-40"
        role="main"
        aria-label="Quote Generator Application"
      >
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center w-full">
          <div className="w-full max-w-[900px]">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <Loader key="loader" />
              ) : error ? (
                <motion.div
                  key="error"
                  className="text-center py-20"
                  role="alert"
                  aria-live="polite"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  {...motionProps}
                >
                  <p className="text-xl font-medium text-slate-300 mb-8">{error}</p>
                  <motion.button
                    onClick={loadQuote}
                    className="button-primary px-8 py-4 rounded-xl font-semibold"
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    aria-label="Try loading a new quote"
                  >
                    Try Again
                  </motion.button>
                </motion.div>
              ) : quote ? (
                <Suspense fallback={<Loader />}>
                  <QuoteCard
                    key={quote.quote + quote.author}
                    quote={quote}
                    onNewQuote={loadQuote}
                    isLoading={isLoading}
                    isLiked={isLiked}
                    onCopy={handleCopy}
                    onShare={handleShare}
                    onFavorite={handleFavorite}
                    interpretation={interpretation}
                    confidence={confidence}
                    interpretationTheme={interpretationTheme}
                    currentUsage={currentUsage}
                    usageSuggestions={usageSuggestions}
                    onToggleUsage={handleToggleUsage}
                  />
                </Suspense>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showFavorites && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleToggleFavorites}
              aria-hidden="true"
            />
            <motion.div
              className="fixed top-0 right-0 h-full w-full sm:w-[480px] z-50 overflow-hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <Suspense fallback={<Loader />}>
                <FavoritesList onBack={handleToggleFavorites} onSelectQuote={handleSelectFavoriteQuote} />
              </Suspense>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <FloatingDock
        onNewQuote={loadQuote}
        onCopy={handleCopy}
        onShare={handleShare}
        onFavorite={handleFavorite}
        onShareImage={handleShareImage}
        onToggleFavorites={handleToggleFavorites}
        isLiked={isLiked}
        isLoading={isLoading}
        hasQuote={!!quote}
      />
    </>
  );
}

function App() {
  return (
    <ToastProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </ToastProvider>
  );
}

export default App;
