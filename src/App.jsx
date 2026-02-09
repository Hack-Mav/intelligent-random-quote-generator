import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import Loader from './components/Loader';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider, useToast } from './components/Toast';
import { fetchQuote } from './services/QuoteService';
import { useTheme } from './context/ThemeContext';
import { handleError } from './utils/errorHandler';
import { useKeyboardAnnouncements, useKeyboardNavigation } from './utils/useKeyboardNavigation';
import { initializeAccessibility, prefersReducedMotion } from './utils/accessibility';
import PerformanceMonitor from './utils/performanceMonitor';

// Lazy load components
const QuoteCard = lazy(() => import('./components/QuoteCard'));
const FavoritesList = lazy(() => import('./components/FavoritesList'));
import './App.css';

function AppContent() {
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [hasLoadedInitialQuote, setHasLoadedInitialQuote] = useState(false);
  const { theme } = useTheme();
  const toast = useToast();
  const { announce } = useKeyboardAnnouncements();

  const loadQuote = useCallback(async () => {
    // Prevent concurrent requests
    if (isLoading) {
      return;
    }
    
    return PerformanceMonitor.measure('quoteGeneration', async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const newQuote = await fetchQuote({ 
          showToast: (message, type = 'info') => {
            if (type === 'warning') {
              toast.warning(message);
            } else if (type === 'error') {
              toast.error(message);
            } else {
              toast.info(message);
            }
          }
        });
        setQuote(newQuote);
        
        // Announce new quote to screen readers
        if (newQuote) {
          announce(`New quote loaded: ${newQuote.quote} by ${newQuote.author}`);
        }
        
        // Show success message for new quotes (but not initial load)
        if (quote) {
          toast.success('New quote loaded!');
        }
        
      } catch (err) {
        const errorInfo = handleError(err, toast, { operation: 'loadQuote' });
        setError(errorInfo.userMessage);
      } finally {
        setIsLoading(false);
      }
    });
  }, [isLoading, quote, toast, announce]);

  // Handle toggling favorites view
  const handleToggleFavorites = useCallback(() => {
    setShowFavorites(prev => {
      const newShowFavorites = !prev;
      announce(newShowFavorites ? 'Opening favorites list' : 'Returning to quote generator');
      return newShowFavorites;
    });
  }, [announce]);

  // Handle selecting a favorite quote
  const handleSelectFavoriteQuote = useCallback((favoriteQuote) => {
    setQuote(favoriteQuote);
    setShowFavorites(false);
    toast.success('Favorite quote loaded!');
    announce(`Loaded favorite quote: ${favoriteQuote.quote.substring(0, 50)}...`);
  }, [toast, announce]);

  // Keyboard navigation setup
  const keyboardActions = useMemo(() => [
    {
      key: 'n',
      handler: () => {
        if (!isLoading && !showFavorites) {
          loadQuote();
          announce('Loading new quote');
        }
      },
      description: 'Load new quote'
    },
    {
      key: 'r',
      handler: () => {
        if (error && !showFavorites) {
          loadQuote();
          announce('Retrying quote load');
        }
      },
      description: 'Retry loading quote'
    },
    {
      key: 'f',
      handler: () => {
        handleToggleFavorites();
      },
      description: 'Toggle favorites view'
    },
    {
      key: 't',
      handler: () => {
        // Cycle through themes
        const themes = ['light', 'dark', 'gradient', 'glassmorphism'];
        const currentThemeIndex = themes.indexOf(theme.name);
        const nextThemeIndex = (currentThemeIndex + 1) % themes.length;
        const nextTheme = themes[nextThemeIndex];
        
        // This would need to be connected to the theme context
        // For now, just announce what would happen
        announce(`Switching to ${nextTheme} theme`);
      },
      description: 'Cycle through themes'
    }
  ], [isLoading, error, loadQuote, announce, showFavorites, handleToggleFavorites]);

  useKeyboardNavigation({ 
    actions: keyboardActions, 
    enabled: true,
    scope: 'global'
  });

  useEffect(() => {
    // Initialize accessibility features
    initializeAccessibility();
    
    // Start performance monitoring
    const monitor = PerformanceMonitor.getInstance();
    monitor.startMonitoring();
    
    // Load initial quote only once
    if (!hasLoadedInitialQuote) {
      loadQuote();
      setHasLoadedInitialQuote(true);
    }
    
    // Cleanup on unmount
    return () => {
      monitor.stopMonitoring();
    };
  }, [loadQuote, hasLoadedInitialQuote]);

  // Add reduced motion support
  const motionProps = useMemo(() => prefersReducedMotion() 
    ? { initial: false, animate: false, transition: { duration: 0 } }
    : {}, []);

  return (
    <main 
      id="main-content"
      className={`min-h-screen py-8 px-4 sm:py-10 sm:px-6 md:py-12 md:px-8 lg:py-16 lg:px-12 ${theme.background}`}
      role="main"
      aria-label={showFavorites ? "Favorites List" : "Quote Generator Application"}
      tabIndex="-1"
    >
      <div className="max-w-4xl mx-auto w-full">
        <Header 
          onToggleFavorites={handleToggleFavorites}
          showFavorites={showFavorites}
        />
        
        <AnimatePresence mode="wait">
          {showFavorites ? (
            <Suspense fallback={<Loader />}>
              <FavoritesList
                key="favorites"
                onBack={handleToggleFavorites}
                onSelectQuote={handleSelectFavoriteQuote}
              />
            </Suspense>
          ) : isLoading ? (
            <Loader key="loader" />
          ) : error ? (
            <motion.div
              key="error"
              className="text-center py-16"
              role="alert"
              aria-live="polite"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              {...motionProps}
            >
              <div className={`mb-6 text-xl font-medium ${theme.textSecondary}`}
                   role="status"
                   aria-describedby="error-description">
                {error}
              </div>
              <motion.button
                onClick={loadQuote}
                className={`px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6 rounded-xl font-semibold transition-all duration-200 touch-manipulation ${theme.buttonPrimary} min-h-[44px] min-w-[120px]`}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                aria-label="Try loading a new quote"
                title="Retry loading quote"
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
              />
            </Suspense>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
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
