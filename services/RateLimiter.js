// services/RateLimiter.js
class RateLimiter {
  constructor() {
    this.calls = new Map();
    this.defaultInterval = 1000; // 1 second default
    
    // Different intervals for different call types
    this.intervals = {
      unreadCount: 30000,      // 30 seconds between unread count checks
      notifications: 2000,     // 2 seconds between notification fetches
      applications: 2000,      // 2 seconds between application fetches
      default: 1000            // 1 second default
    };
  }

  /**
   * Get appropriate interval for a key
   */
  getIntervalForKey(key, minInterval = null) {
    if (minInterval !== null) return minInterval;
    
    if (key === 'getUnreadCount' || key.includes('unread-count')) {
      return this.intervals.unreadCount;
    }
    if (key.includes('getNotifications')) {
      return this.intervals.notifications;
    }
    if (key.includes('getMyApplications')) {
      return this.intervals.applications;
    }
    return this.intervals.default;
  }

  /**
   * Check if a call to a specific key is allowed
   */
  isAllowed(key, minInterval = null) {
    const interval = this.getIntervalForKey(key, minInterval);
    const now = Date.now();
    const lastCall = this.calls.get(key) || 0;
    
    if (now - lastCall < interval) {
      const remaining = Math.ceil((interval - (now - lastCall)) / 1000);
      // Only log rate limiting occasionally to avoid spam
      if (!this._lastLogged || now - this._lastLogged > 10000) {
        console.log(`⏱️ Rate limited: ${key} - Next allowed in ${remaining}s`);
        this._lastLogged = now;
      }
      return false;
    }
    
    this.calls.set(key, now);
    return true;
  }

  /**
   * Execute a function with rate limiting
   */
  async execute(key, fn, minInterval = null) {
    if (!this.isAllowed(key, minInterval)) {
      return { 
        success: false, 
        message: 'Too many requests, please try again later',
        rateLimited: true 
      };
    }
    
    try {
      return await fn();
    } catch (error) {
      console.error(`❌ RateLimiter error for ${key}:`, error);
      throw error;
    }
  }

  /**
   * Clear all rate limit records
   */
  clear() {
    this.calls.clear();
    console.log('🗑️ Rate limiter cleared');
  }

  /**
   * Clear a specific key
   */
  clearKey(key) {
    this.calls.delete(key);
    console.log(`🗑️ Rate limiter cleared for: ${key}`);
  }
}

// Create a singleton instance
const rateLimiter = new RateLimiter();

export { RateLimiter };
export default rateLimiter;