/**
 * Helper Utilities
 * Pure functions for data transformation and formatting
 */

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Raw text content
 * @returns {string} Escaped HTML
 */
export function escapeHtml(text) {
  if (!text) return '';
  
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format a number with commas for readability
 * @param {number} num - Number to format
 * @returns {string} Formatted number string
 */
export function formatNumber(num) {
  if (typeof num !== 'number') return '0';
  return num.toLocaleString();
}

/**
 * Capitalize the first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format location name for display
 * @param {string} location - Raw location string
 * @returns {string} Formatted location name
 */
export function formatLocation(location) {
  if (!location || location === 'unknown') return 'Unknown';
  return capitalize(location);
}

/**
 * Truncate text to a specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text with ellipsis if needed
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Create a unique fingerprint for deduplication
 * @param {string} text - Message text
 * @param {number} length - Fingerprint length
 * @returns {string} Fingerprint string
 */
export function createFingerprint(text, length = 150) {
  if (!text) return '';
  return text.substring(0, length).toLowerCase().trim();
}

/**
 * Debounce function execution
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(fn, delay = 300) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Check if an experience matches search criteria
 * @param {Object} experience - Experience object
 * @param {Object} filters - Filter criteria
 * @returns {boolean} True if matches
 */
export function matchesFilters(experience, filters) {
  const { status, location, search } = filters;
  
  // Status filter
  if (status && status !== 'all') {
    if (experience.categories?.status !== status) return false;
  }
  
  // Location filter
  if (location && location !== 'all') {
    if (experience.categories?.location !== location) return false;
  }
  
  // Search filter
  if (search && search.trim()) {
    const searchLower = search.toLowerCase();
    const textMatch = experience.text?.toLowerCase().includes(searchLower);
    const authorMatch = experience.author?.toLowerCase().includes(searchLower);
    if (!textMatch && !authorMatch) return false;
  }
  
  return true;
}

/**
 * Calculate statistics from experiences array
 * @param {Array} experiences - Array of experience objects
 * @returns {Object} Statistics object
 */
export function calculateStats(experiences) {
  if (!Array.isArray(experiences)) {
    return { total: 0, approved: 0, rejected: 0, pending: 0 };
  }
  
  return {
    total: experiences.length,
    approved: experiences.filter(e => e.categories?.status === 'approved').length,
    rejected: experiences.filter(e => e.categories?.status === 'rejected').length,
    pending: experiences.filter(e => e.categories?.status === 'pending' || e.categories?.status === 'admin_processing').length
  };
}

/**
 * Get unique locations from experiences
 * @param {Array} experiences - Array of experience objects
 * @returns {Array} Array of unique locations
 */
export function getUniqueLocations(experiences) {
  if (!Array.isArray(experiences)) return [];
  
  const locations = experiences
    .map(e => e.categories?.location)
    .filter(loc => loc && loc !== 'unknown')
    .filter((loc, index, arr) => arr.indexOf(loc) === index);
  
  return locations.sort();
}

/**
 * Format date for display
 * @param {string} dateStr - Date string
 * @returns {string} Formatted date
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}
