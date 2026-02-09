// Error handling utility for categorizing and providing user-friendly error messages

export const ErrorTypes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  API_ERROR: 'API_ERROR',
  PARSE_ERROR: 'PARSE_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  STORAGE_ERROR: 'STORAGE_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR'
};

export const ErrorSeverity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Error message templates
const ErrorMessages = {
  [ErrorTypes.NETWORK_ERROR]: {
    message: 'Network connection issue. Please check your internet connection.',
    userMessage: 'Unable to connect. Please check your internet connection and try again.',
    severity: ErrorSeverity.MEDIUM,
    retryable: true
  },
  [ErrorTypes.API_ERROR]: {
    message: 'API service is currently unavailable.',
    userMessage: 'Quote service is temporarily unavailable. Using fallback quotes.',
    severity: ErrorSeverity.MEDIUM,
    retryable: true
  },
  [ErrorTypes.PARSE_ERROR]: {
    message: 'Failed to process quote data.',
    userMessage: 'Quote data format issue. Trying next quote...',
    severity: ErrorSeverity.LOW,
    retryable: true
  },
  [ErrorTypes.VALIDATION_ERROR]: {
    message: 'Invalid quote data received.',
    userMessage: 'Received invalid quote data. Please try again.',
    severity: ErrorSeverity.LOW,
    retryable: true
  },
  [ErrorTypes.STORAGE_ERROR]: {
    message: 'Local storage access failed.',
    userMessage: 'Unable to save favorites. Browser storage may be full or disabled.',
    severity: ErrorSeverity.LOW,
    retryable: false
  },
  [ErrorTypes.RATE_LIMIT_ERROR]: {
    message: 'API rate limit exceeded.',
    userMessage: 'Too many requests. Please wait a moment before trying again.',
    severity: ErrorSeverity.MEDIUM,
    retryable: true,
    retryDelay: 5000
  },
  [ErrorTypes.UNKNOWN_ERROR]: {
    message: 'An unexpected error occurred.',
    userMessage: 'Something went wrong. Please try again in a moment.',
    severity: ErrorSeverity.MEDIUM,
    retryable: true
  }
};

// Categorize error based on error object and context
export const categorizeError = (error) => {
  if (!error) {
    return {
      type: ErrorTypes.UNKNOWN_ERROR,
      severity: ErrorSeverity.MEDIUM,
      message: ErrorMessages[ErrorTypes.UNKNOWN_ERROR].message,
      userMessage: ErrorMessages[ErrorTypes.UNKNOWN_ERROR].userMessage,
      retryable: true,
      originalError: error
    };
  }

  // Network errors
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return {
      type: ErrorTypes.NETWORK_ERROR,
      severity: ErrorSeverity.MEDIUM,
      message: ErrorMessages[ErrorTypes.NETWORK_ERROR].message,
      userMessage: ErrorMessages[ErrorTypes.NETWORK_ERROR].userMessage,
      retryable: true,
      originalError: error
    };
  }

  // HTTP status errors
  if (error.status || error.response?.status) {
    const status = error.status || error.response.status;
    
    if (status === 429) {
      return {
        type: ErrorTypes.RATE_LIMIT_ERROR,
        severity: ErrorSeverity.MEDIUM,
        message: ErrorMessages[ErrorTypes.RATE_LIMIT_ERROR].message,
        userMessage: ErrorMessages[ErrorTypes.RATE_LIMIT_ERROR].userMessage,
        retryable: true,
        retryDelay: 5000,
        originalError: error
      };
    }
    
    if (status >= 500) {
      return {
        type: ErrorTypes.API_ERROR,
        severity: ErrorSeverity.MEDIUM,
        message: ErrorMessages[ErrorTypes.API_ERROR].message,
        userMessage: ErrorMessages[ErrorTypes.API_ERROR].userMessage,
        retryable: true,
        originalError: error
      };
    }
    
    if (status >= 400) {
      return {
        type: ErrorTypes.VALIDATION_ERROR,
        severity: ErrorSeverity.LOW,
        message: ErrorMessages[ErrorTypes.VALIDATION_ERROR].message,
        userMessage: ErrorMessages[ErrorTypes.VALIDATION_ERROR].userMessage,
        retryable: true,
        originalError: error
      };
    }
  }

  // JSON parsing errors
  if (error instanceof SyntaxError && error.message.includes('JSON')) {
    return {
      type: ErrorTypes.PARSE_ERROR,
      severity: ErrorSeverity.LOW,
      message: ErrorMessages[ErrorTypes.PARSE_ERROR].message,
      userMessage: ErrorMessages[ErrorTypes.PARSE_ERROR].userMessage,
      retryable: true,
      originalError: error
    };
  }

  // Storage errors (QuotaExceededError, etc.)
  if (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
    return {
      type: ErrorTypes.STORAGE_ERROR,
      severity: ErrorSeverity.LOW,
      message: ErrorMessages[ErrorTypes.STORAGE_ERROR].message,
      userMessage: ErrorMessages[ErrorTypes.STORAGE_ERROR].userMessage,
      retryable: false,
      originalError: error
    };
  }

  // Default to unknown error
  return {
    type: ErrorTypes.UNKNOWN_ERROR,
    severity: ErrorSeverity.MEDIUM,
    message: ErrorMessages[ErrorTypes.UNKNOWN_ERROR].message,
    userMessage: ErrorMessages[ErrorTypes.UNKNOWN_ERROR].userMessage,
    retryable: true,
    originalError: error
  };
};

// Enhanced error logging
export const logError = (errorInfo, context = {}) => {
  const { type, severity, message, originalError } = errorInfo;
  
  const logData = {
    timestamp: new Date().toISOString(),
    type,
    severity,
    message,
    context,
    userAgent: navigator.userAgent,
    url: window.location.href,
    originalError: originalError ? {
      name: originalError.name,
      message: originalError.message,
      stack: originalError.stack
    } : null
  };

  // Log to console with appropriate level
  switch (severity) {
    case ErrorSeverity.CRITICAL:
      console.error('🚨 CRITICAL ERROR:', logData);
      break;
    case ErrorSeverity.HIGH:
      console.error('❌ HIGH ERROR:', logData);
      break;
    case ErrorSeverity.MEDIUM:
      console.warn('⚠️ MEDIUM ERROR:', logData);
      break;
    case ErrorSeverity.LOW:
      console.info('ℹ️ LOW ERROR:', logData);
      break;
    default:
      console.log('📋 ERROR LOG:', logData);
  }

  // In production, you might want to send this to an error tracking service
  if (process.env.NODE_ENV === 'production' && severity !== ErrorSeverity.LOW) {
    // Example: sendToErrorService(logData);
    console.log('Would send to error service:', logData);
  }

  return logData;
};

// Retry mechanism with exponential backoff
export const createRetryFunction = (fn, maxAttempts = 3, baseDelay = 1000) => {
  return async (...args) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error;
        const errorInfo = categorizeError(error);
        
        // Don't retry non-retryable errors
        if (!errorInfo.retryable) {
          throw errorInfo;
        }
        
        // If this is the last attempt, throw the error
        if (attempt === maxAttempts) {
          throw errorInfo;
        }
        
        // Calculate delay with exponential backoff
        const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), 10000);
        
        console.log(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  };
};

// Handle error with toast notification
export const handleError = (error, toast, context = {}) => {
  const errorInfo = categorizeError(error);
  logError(errorInfo, context);
  
  // Show appropriate toast notification
  if (toast) {
    switch (errorInfo.severity) {
      case ErrorSeverity.CRITICAL:
      case ErrorSeverity.HIGH:
        toast.error(errorInfo.userMessage, 8000);
        break;
      case ErrorSeverity.MEDIUM:
        toast.warning(errorInfo.userMessage, 6000);
        break;
      case ErrorSeverity.LOW:
        toast.info(errorInfo.userMessage, 4000);
        break;
      default:
        toast.info(errorInfo.userMessage, 5000);
    }
  }
  
  return errorInfo;
};

export default {
  ErrorTypes,
  ErrorSeverity,
  categorizeError,
  logError,
  createRetryFunction,
  handleError,
  ErrorMessages
};
