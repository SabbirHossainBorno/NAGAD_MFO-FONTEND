// hooks/useRateLimiter.js
import { useRef, useCallback } from 'react';
import rateLimiter from '../services/RateLimiter';

/**
 * React hook for rate limiting
 * @param {number} defaultInterval - Default interval in milliseconds
 * @returns {Object} Rate limiter functions
 */
export const useRateLimiter = (defaultInterval = 1000) => {
  const limiter = useRef(rateLimiter);
  
  /**
   * Execute a function with rate limiting
   * @param {string} key - Unique identifier
   * @param {Function} fn - Function to execute
   * @param {number} interval - Custom interval (optional)
   */
  const execute = useCallback(async (key, fn, interval = null) => {
    return await limiter.current.execute(key, fn, interval || defaultInterval);
  }, [defaultInterval]);
  
  /**
   * Check if a key is allowed
   * @param {string} key - Unique identifier
   * @param {number} interval - Custom interval (optional)
   */
  const isAllowed = useCallback((key, interval = null) => {
    return limiter.current.isAllowed(key, interval || defaultInterval);
  }, [defaultInterval]);
  
  /**
   * Get remaining wait time
   * @param {string} key - Unique identifier
   * @param {number} interval - Custom interval (optional)
   */
  const getRemainingTime = useCallback((key, interval = null) => {
    return limiter.current.getRemainingTime(key, interval || defaultInterval);
  }, [defaultInterval]);
  
  return {
    execute,
    isAllowed,
    getRemainingTime,
    clear: () => limiter.current.clear(),
    clearKey: (key) => limiter.current.clearKey(key),
  };
};

export default useRateLimiter;