import { selectRandomQuote } from '../utils/selectRandomQuote';
import { fallbackQuotes } from '../data/fallbackQuotes';
import { createRetryFunction, categorizeError, ErrorTypes } from '../utils/errorHandler';

const API_URL = 'https://api.quotable.io/random';
const FALLBACK_API_URL = 'https://stoic-quotes.com/api/quote'; // Alternative API
const MAX_RETRIES = 1; // Reduced from 2 to minimize redundant requests

// Track active requests to prevent duplicates
const activeRequests = new Map();

// Enhanced fetch with retry mechanism and fallback API
const fetchQuoteWithRetry = createRetryFunction(async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
  
  try {
    // Try primary API first
    const response = await fetch(API_URL, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const error = new Error(`HTTP error! status: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    
    const data = await response.json();
    
    if (!data.content || !data.author) {
      throw new Error('Invalid quote data received');
    }
    
    return {
      quote: data.content.trim(),
      author: data.author.trim() || 'Unknown'
    };
    
  } catch (error) {
    clearTimeout(timeoutId);
    
    // If primary API fails, try fallback API
    try {
      const fallbackResponse = await fetch(FALLBACK_API_URL, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (fallbackResponse.ok) {
        const fallbackData = await fallbackResponse.json();
        if (fallbackData.text && fallbackData.author) {
          return {
            quote: fallbackData.text.trim(),
            author: fallbackData.author.trim() || 'Unknown'
          };
        }
      }
    } catch {
      // Fallback API failed, will use local fallback quotes
    }
    
    // Enhance error with more context
    if (error.name === 'AbortError') {
      const timeoutError = new Error('Request timeout - API took too long to respond');
      timeoutError.type = ErrorTypes.NETWORK_ERROR;
      throw timeoutError;
    }
    
    throw error;
  }
}, MAX_RETRIES + 1); // +1 for initial attempt

export const fetchQuote = async (options = {}) => {
  const { useFallback = true, showToast = null } = options;
  
  // Create a unique key for this request
  const requestKey = JSON.stringify(options);
  
  // Check if there's already an active request with the same options
  if (activeRequests.has(requestKey)) {
    return activeRequests.get(requestKey);
  }
  
  // Create the request promise
  const requestPromise = (async () => {
    try {
      const result = await fetchQuoteWithRetry();
      return result;
    } catch (error) {
      const errorInfo = categorizeError(error);
      
      // Show toast notification if provided
      if (showToast && errorInfo.type !== ErrorTypes.PARSE_ERROR) {
        // Don't show toast for parse errors since we'll retry silently
        showToast(errorInfo.userMessage, errorInfo.severity === 'low' ? 'info' : 'warning');
      }
      
      // Use fallback unless explicitly disabled
      if (useFallback) {
        return selectRandomQuote(fallbackQuotes);
      }
      
      throw errorInfo;
    } finally {
      // Clean up the active request
      activeRequests.delete(requestKey);
    }
  })();
  
  // Store the active request
  activeRequests.set(requestKey, requestPromise);
  
  return requestPromise;
};

export const getFallbackQuote = () => {
  return selectRandomQuote(fallbackQuotes);
};

// Batch fetch for getting multiple quotes (for future features)
export const fetchMultipleQuotes = async (count = 3, options = {}) => {
  const quotes = [];
  const errors = [];
  
  for (let i = 0; i < count; i++) {
    try {
      const quote = await fetchQuote({ ...options, useFallback: false });
      quotes.push(quote);
    } catch (error) {
      errors.push(error);
      
      // If we have some quotes and this is the last attempt, use fallback
      if (quotes.length > 0 && i === count - 1) {
        quotes.push(selectRandomQuote(fallbackQuotes));
      } else if (quotes.length === 0 && i === count - 1) {
        // No quotes succeeded, use fallback for all
        for (let j = 0; j < count; j++) {
          quotes.push(selectRandomQuote(fallbackQuotes));
        }
      }
    }
  }
  
  return { quotes, errors };
};
