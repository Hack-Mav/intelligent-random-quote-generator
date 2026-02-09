import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

// Fallback UI component for different states
export const FallbackUI = ({ 
  type = 'loading', 
  message, 
  onRetry, 
  onDismiss,
  retryCount = 0,
  maxRetries = 3 
}) => {
  const { theme } = useTheme();

  const getUIConfig = () => {
    switch (type) {
      case 'loading':
        return {
          icon: '⏳',
          title: 'Loading...',
          message: message || 'Fetching your inspiring quote...',
          showRetry: false,
          showDismiss: false
        };
      case 'network':
        return {
          icon: '🌐',
          title: 'Network Issue',
          message: message || 'Having trouble connecting. Check your internet connection.',
          showRetry: true,
          showDismiss: true
        };
      case 'api-error':
        return {
          icon: '🔧',
          title: 'Service Unavailable',
          message: message || 'Quote service is temporarily down. Using fallback quotes.',
          showRetry: false,
          showDismiss: true
        };
      case 'parse-error':
        return {
          icon: '📝',
          title: 'Data Issue',
          message: message || 'Received messy data. Trying again...',
          showRetry: true,
          showDismiss: false
        };
      case 'storage-error':
        return {
          icon: '💾',
          title: 'Storage Issue',
          message: message || 'Can\'t save favorites. Browser storage might be full.',
          showRetry: false,
          showDismiss: true
        };
      case 'rate-limit':
        return {
          icon: '⏱️',
          title: 'Slow Down!',
          message: message || 'Too many requests. Please wait a moment.',
          showRetry: true,
          showDismiss: false,
          retryDelay: 5000
        };
      case 'empty-state':
        return {
          icon: '📚',
          title: 'No Quotes Yet',
          message: message || 'Start exploring inspiring quotes!',
          showRetry: true,
          showDismiss: false
        };
      case 'offline':
        return {
          icon: '📵',
          title: 'Offline Mode',
          message: message || 'You\'re offline. Using cached quotes.',
          showRetry: false,
          showDismiss: true
        };
      default:
        return {
          icon: '😅',
          title: 'Something\'s Off',
          message: message || 'Unexpected issue occurred.',
          showRetry: true,
          showDismiss: true
        };
    }
  };

  const config = getUIConfig();
  const canRetry = config.showRetry && retryCount < maxRetries;

  return (
    <motion.div
      className={`text-center py-12 px-4 ${theme.cardBackground} rounded-xl`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="text-4xl mb-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        {type === 'loading' ? (
          <div className="animate-spin inline-block">{config.icon}</div>
        ) : (
          config.icon
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <h3 className={`text-lg font-semibold mb-2 ${theme.textPrimary}`}>
          {config.title}
        </h3>
        <p className={`text-sm mb-6 ${theme.textSecondary}`}>
          {config.message}
        </p>
        
        {retryCount > 0 && (
          <p className={`text-xs mb-4 ${theme.textSecondary} opacity-75`}>
            Retry {retryCount}/{maxRetries}
          </p>
        )}
      </motion.div>

      {(canRetry || config.showDismiss) && (
        <motion.div
          className="flex flex-col sm:flex-row gap-3 justify-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          {canRetry && onRetry && (
            <motion.button
              onClick={onRetry}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${theme.buttonPrimary}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Try Again {retryCount > 0 && `(${retryCount}/${maxRetries})`}
            </motion.button>
          )}
          
          {config.showDismiss && onDismiss && (
            <motion.button
              onClick={onDismiss}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${theme.buttonSecondary}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Dismiss
            </motion.button>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

// Skeleton loading component
export const SkeletonLoader = () => {
  const { theme } = useTheme();

  return (
    <div className={`p-6 ${theme.cardBackground} rounded-xl`}>
      <div className="space-y-4">
        {/* Quote skeleton */}
        <div className="space-y-2">
          <div className={`h-4 ${theme.textSecondary} rounded animate-pulse`} style={{width: '90%'}}></div>
          <div className={`h-4 ${theme.textSecondary} rounded animate-pulse`} style={{width: '75%'}}></div>
          <div className={`h-4 ${theme.textSecondary} rounded animate-pulse`} style={{width: '85%'}}></div>
          <div className={`h-4 ${theme.textSecondary} rounded animate-pulse`} style={{width: '60%'}}></div>
        </div>
        
        {/* Author skeleton */}
        <div className="flex justify-end">
          <div className={`h-3 ${theme.textSecondary} rounded animate-pulse`} style={{width: '120px'}}></div>
        </div>
        
        {/* Buttons skeleton */}
        <div className="flex justify-center space-x-3 pt-4">
          <div className={`h-10 ${theme.buttonSecondary} rounded-lg animate-pulse`} style={{width: '100px'}}></div>
          <div className={`h-10 ${theme.buttonSecondary} rounded-lg animate-pulse`} style={{width: '100px'}}></div>
          <div className={`h-10 ${theme.buttonSecondary} rounded-lg animate-pulse`} style={{width: '100px'}}></div>
        </div>
      </div>
    </div>
  );
};

// Inline error component for smaller spaces
export const InlineError = ({ message, onRetry, size = 'small' }) => {
  const { theme } = useTheme();
  
  const sizeClasses = {
    small: 'text-sm py-2 px-3',
    medium: 'text-base py-3 px-4',
    large: 'text-lg py-4 px-6'
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${theme.cardBackground} rounded-lg text-center`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <p className={`${theme.textSecondary} mb-2`}>
        <span className="mr-2">⚠️</span>
        {message || 'Something went wrong'}
      </p>
      {onRetry && (
        <motion.button
          onClick={onRetry}
          className={`text-xs ${theme.buttonPrimary} px-3 py-1 rounded`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Retry
        </motion.button>
      )}
    </motion.div>
  );
};

// Network status indicator
export const NetworkStatus = ({ isOnline, onRetry }) => {
  const { theme } = useTheme();

  if (isOnline) return null;

  return (
    <motion.div
      className={`fixed top-0 left-0 right-0 z-40 ${theme.cardBackground} border-b ${theme.border}`}
      initial={{ y: -50 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="text-center py-2 px-4">
        <p className={`text-sm ${theme.textSecondary}`}>
          <span className="mr-2">📵</span>
          You're offline. Some features may be limited.
          {onRetry && (
            <motion.button
              onClick={onRetry}
              className={`ml-2 ${theme.buttonPrimary} px-2 py-1 rounded text-xs`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Reconnect
            </motion.button>
          )}
        </p>
      </div>
    </motion.div>
  );
};

export default FallbackUI;
