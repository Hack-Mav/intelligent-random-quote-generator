import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { categorizeError, logError, ErrorTypes, ErrorSeverity } from '../utils/errorHandler';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorCategory: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Categorize the error
    const errorCategory = categorizeError(error);
    
    this.setState({
      error: error,
      errorInfo: errorInfo,
      errorCategory: errorCategory
    });
    
    // Log the error with enhanced information
    logError(errorCategory, {
      componentStack: errorInfo.componentStack,
      retryCount: this.state.retryCount,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    });
  }

  handleReset = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorCategory: null,
      retryCount: this.state.retryCount + 1
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorBoundaryUI 
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          errorCategory={this.state.errorCategory}
          onReset={this.handleReset}
          onReload={this.handleReload}
          retryCount={this.state.retryCount}
        />
      );
    }

    return this.props.children;
  }
}

const ErrorBoundaryUI = ({ error, errorInfo, errorCategory, onReset, onReload, retryCount }) => {
  const { theme } = useTheme();

  // Get appropriate icon and message based on error type
  const getErrorDisplay = () => {
    if (!errorCategory) {
      return {
        icon: '😅',
        title: 'Oops! Something went wrong',
        message: 'We encountered an unexpected error. Don\'t worry, your favorite quotes are still safe!',
        severity: 'medium'
      };
    }

    switch (errorCategory.type) {
      case ErrorTypes.NETWORK_ERROR:
        return {
          icon: '🌐',
          title: 'Network Connection Issue',
          message: 'Having trouble connecting to our servers. Check your internet connection and try again.',
          severity: 'medium'
        };
      case ErrorTypes.API_ERROR:
        return {
          icon: '🔧',
          title: 'Service Temporarily Unavailable',
          message: 'Our quote service is taking a quick break. We\'ll try again with our backup quotes.',
          severity: 'medium'
        };
      case ErrorTypes.PARSE_ERROR:
        return {
          icon: '📝',
          title: 'Data Processing Issue',
          message: 'We received some messy data. Let\'s try that again with a cleaner quote.',
          severity: 'low'
        };
      case ErrorTypes.VALIDATION_ERROR:
        return {
          icon: '⚠️',
          title: 'Invalid Data Received',
          message: 'The quote data doesn\'t look quite right. Let\'s try another one.',
          severity: 'low'
        };
      case ErrorTypes.STORAGE_ERROR:
        return {
          icon: '💾',
          title: 'Storage Issue',
          message: 'Having trouble saving your favorites. Your browser storage might be full.',
          severity: 'low'
        };
      case ErrorTypes.RATE_LIMIT_ERROR:
        return {
          icon: '⏱️',
          title: 'Too Many Requests',
          message: 'Whoa there! You\'re moving too fast. Take a moment and try again.',
          severity: 'medium'
        };
      default:
        return {
          icon: '😅',
          title: 'Unexpected Error',
          message: 'Something unexpected happened. Let\'s get you back to inspiring quotes!',
          severity: 'medium'
        };
    }
  };

  const errorDisplay = getErrorDisplay();
  const shouldShowRetry = errorCategory?.retryable !== false && retryCount < 3;

  return (
    <motion.div
      className={`min-h-screen flex items-center justify-center px-4 ${theme.background}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      role="alert"
      aria-live="assertive"
    >
      <div className="max-w-[672px] w-full text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="text-6xl mb-6" role="img" aria-label={`Error icon: ${errorDisplay.icon}`}>{errorDisplay.icon}</div>
          <h1 className={`text-3xl md:text-4xl font-bold mb-4 ${theme.textPrimary}`}
              id="error-title">
            {errorDisplay.title}
          </h1>
          <p className={`text-lg mb-8 ${theme.textSecondary}`}
             id="error-message"
             aria-describedby="error-title">
            {errorDisplay.message}
          </p>
          
          {retryCount > 0 && (
            <p className={`text-sm mb-6 ${theme.textSecondary} opacity-75`}
               role="status"
               aria-live="polite">
              Retry attempt {retryCount}/3
            </p>
          )}
        </motion.div>

        <motion.div
          className="space-y-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          role="group"
          aria-label="Error recovery options"
        >
          {shouldShowRetry && (
            <motion.button
              onClick={onReset}
              className={`w-full px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${theme.buttonPrimary}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Try again to recover from error"
            >
              Try Again {retryCount > 0 && `(${retryCount}/3)`}
            </motion.button>
          )}
          
          <motion.button
            onClick={onReload}
            className={`w-full px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${theme.buttonSecondary}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            aria-label="Reload the page to recover from error"
          >
            Reload Page
          </motion.button>
          
          {!shouldShowRetry && retryCount >= 3 && (
            <motion.button
              onClick={() => window.location.href = '/'}
              className={`w-full px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${theme.buttonSecondary}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Go to homepage"
            >
              Go to Homepage
            </motion.button>
          )}
        </motion.div>

        {process.env.NODE_ENV === 'development' && error && (
          <motion.details
            className="mt-8 text-left"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            aria-label="Error details for development"
          >
            <summary className={`cursor-pointer font-semibold mb-2 ${theme.textSecondary}`}>
              Error Details (Development Only)
            </summary>
            <div className={`p-4 rounded-lg text-sm font-mono ${theme.cardBackground} ${theme.textSecondary}`}
                 role="region"
                 aria-label="Development error information">
              {errorCategory && (
                <div className="mb-4">
                  <p className="font-semibold mb-1">Error Type:</p>
                  <p className="mb-2">{errorCategory.type}</p>
                  <p className="font-semibold mb-1">Severity:</p>
                  <p className="mb-2">{errorCategory.severity}</p>
                  <p className="font-semibold mb-1">Retryable:</p>
                  <p className="mb-2">{errorCategory.retryable ? 'Yes' : 'No'}</p>
                </div>
              )}
              <p className="font-semibold mb-2">Error:</p>
              <pre className="whitespace-pre-wrap mb-4">{error.toString()}</pre>
              {errorInfo && (
                <>
                  <p className="font-semibold mb-2">Component Stack:</p>
                  <pre className="whitespace-pre-wrap">{errorInfo.componentStack}</pre>
                </>
              )}
            </div>
          </motion.details>
        )}
      </div>
    </motion.div>
  );
};

export default ErrorBoundary;
