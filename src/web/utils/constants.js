/**
 * Application Constants
 * Centralized configuration values
 */

/**
 * Filter configuration
 */
export const FILTERS = {
  STATUS: {
    ALL: 'all',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    PENDING: 'pending'
  },
  
  LOCATIONS: [
    'mumbai',
    'chennai',
    'delhi',
    'hyderabad',
    'kolkata'
  ]
};

/**
 * Display configuration
 */
export const DISPLAY = {
  CARD_MAX_HEIGHT: 280,      // pixels
  SCROLLBAR_WIDTH: 8,        // pixels
  DEBOUNCE_DELAY: 150,       // milliseconds
  ANIMATION_DURATION: 300    // milliseconds
};

/**
 * CSS Class names (for consistency)
 */
export const CLASSES = {
  CARD: 'experience-card',
  CARD_APPROVED: 'approved',
  CARD_REJECTED: 'rejected',
  CARD_PENDING: 'pending',
  BADGE: 'badge',
  BADGE_STATUS: 'badge--status',
  BADGE_LOCATION: 'badge--location',
  TAG: 'tag'
};

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  FILTERS: 'visa-fetcher-filters',
  LAST_VISIT: 'visa-fetcher-last-visit'
};

/**
 * API/Service configuration
 */
export const CONFIG = {
  DATA_URL: './data.js',
  DEFAULT_LOCALE: 'en-US',
  ITEMS_PER_PAGE: 10
};
