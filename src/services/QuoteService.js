import DOMPurify from 'dompurify';
import { selectRandomQuote } from '../utils/selectRandomQuote';
import { fallbackQuotes } from '../data/fallbackQuotes';
import { createRetryFunction, categorizeError, ErrorTypes } from '../utils/errorHandler';

const sanitizeQuoteText = (text) => {
  const cleanHtml = DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
  const temp = document.createElement('div');
  temp.innerHTML = cleanHtml;
  return temp.textContent.trim();
};

const API_URL = process.env.VITE_API_BASE_URL || 'https://api.quotable.io/random';
const FALLBACK_API_URL = process.env.VITE_FALLBACK_API_URL || 'https://stoic-quotes.com/api/quote'; // Alternative API
const MAX_RETRIES = 1; // Reduced from 2 to minimize redundant requests

// Track active requests to prevent duplicates
const activeRequests = new Map();

// Circuit breaker state to back off after repeated API failures
const CIRCUIT_THRESHOLD = 10;
const CIRCUIT_TIMEOUT = 30000; // 30 seconds

const circuitBreaker = {
  state: 'CLOSED', // 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  failures: 0,
  nextAttempt: 0,
};

// Quote cache in localStorage to reduce API dependency
const QUOTE_CACHE_KEY = 'quote-cache';
const MAX_CACHED_QUOTES = 20;

const getCachedQuotes = () => {
  try {
    const stored = localStorage.getItem(QUOTE_CACHE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveCachedQuotes = (quotes) => {
  try {
    localStorage.setItem(QUOTE_CACHE_KEY, JSON.stringify(quotes));
  } catch {
    // Storage may be disabled or full; gracefully fall back to no cache
  }
};

const cacheQuote = (quote) => {
  const quotes = getCachedQuotes();
  const exists = quotes.some(q => q.quote === quote.quote && q.author === quote.author);
  if (exists) return;
  const newQuotes = [quote, ...quotes].slice(0, MAX_CACHED_QUOTES);
  saveCachedQuotes(newQuotes);
};

const getRandomCachedQuote = () => {
  const quotes = getCachedQuotes();
  return quotes.length > 0 ? selectRandomQuote(quotes) : null;
};

// Fetch with a per-request timeout and cleanup
const fetchWithTimeout = async (url, timeout = 3000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      const error = new Error(`HTTP error! status: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
};

// Enhanced fetch with retry mechanism and fallback API
const fetchQuoteWithRetry = createRetryFunction(async () => {
  try {
    // Try primary API first
    const data = await fetchWithTimeout(API_URL, 3000);

    if (!data.content || !data.author) {
      throw new Error('Invalid quote data received');
    }

    return {
      quote: sanitizeQuoteText(data.content),
      author: sanitizeQuoteText(data.author) || 'Unknown'
    };

  } catch (primaryError) {
    // If primary API fails, try fallback API
    try {
      const fallbackData = await fetchWithTimeout(FALLBACK_API_URL, 3000);

      if (fallbackData.text && fallbackData.author) {
        return {
          quote: sanitizeQuoteText(fallbackData.text),
          author: sanitizeQuoteText(fallbackData.author) || 'Unknown'
        };
      }
    } catch {
      // Fallback API failed, will use local fallback quotes
    }

    // Enhance error with more context
    if (primaryError.name === 'AbortError') {
      const timeoutError = new Error('Request timeout - API took too long to respond');
      timeoutError.type = ErrorTypes.NETWORK_ERROR;
      throw timeoutError;
    }

    throw primaryError;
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
      // Check circuit breaker before making network calls
      if (circuitBreaker.state === 'OPEN') {
        if (Date.now() < circuitBreaker.nextAttempt) {
          throw new Error('Circuit breaker is open - using cached/fallback quotes');
        }
        circuitBreaker.state = 'HALF_OPEN';
      }

      const result = await fetchQuoteWithRetry();
      circuitBreaker.failures = 0;
      circuitBreaker.state = 'CLOSED';
      cacheQuote(result);
      return result;
    } catch (error) {
      if (circuitBreaker.state !== 'OPEN') {
        circuitBreaker.failures += 1;
        if (circuitBreaker.failures >= CIRCUIT_THRESHOLD) {
          circuitBreaker.state = 'OPEN';
          circuitBreaker.nextAttempt = Date.now() + CIRCUIT_TIMEOUT;
        }
      }

      const errorInfo = categorizeError(error);

      // Show toast notification if provided, unless the circuit is open
      if (showToast && circuitBreaker.state !== 'OPEN' && errorInfo.type !== ErrorTypes.PARSE_ERROR) {
        // Don't show toast for parse errors since we'll retry silently
        showToast(errorInfo.userMessage, errorInfo.severity === 'low' ? 'info' : 'warning');
      }

      // Use cached quote or fallback unless explicitly disabled
      if (useFallback) {
        const cached = getRandomCachedQuote();
        return cached || selectRandomQuote(fallbackQuotes);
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
