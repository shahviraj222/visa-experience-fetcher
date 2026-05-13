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
 * Supports both old and new OCR data formats
 * @param {Object} experience - Experience object
 * @param {Object} filters - Filter criteria
 * @returns {boolean} True if matches
 */
export function matchesFilters(experience, filters) {
  const { status, consulate, location, search } = filters;
  
  // Status filter
  if (status && status !== 'all') {
    if (experience.status !== status) return false;
  }
  
  // Consulate/location filter (support both field names)
  const loc = consulate || location;
  if (loc && loc !== 'all') {
    const expConsulate = (experience.consulate || experience.location || '').toLowerCase();
    if (expConsulate !== loc.toLowerCase()) return false;
  }
  
  // Search filter
  if (search && search.trim()) {
    const searchLower = search.toLowerCase();
    
    // Search in multiple fields
    const textMatch = experience.text?.toLowerCase().includes(searchLower);
    const uniMatch = experience.university?.toLowerCase().includes(searchLower);
    const courseMatch = experience.course?.toLowerCase().includes(searchLower);
    const rawMatch = experience.raw_text?.toLowerCase().includes(searchLower);
    
    // Search in Q&A
    const qaMatch = experience.questions_answers?.some(qa => 
      qa.question?.toLowerCase().includes(searchLower) ||
      qa.answer?.toLowerCase().includes(searchLower)
    );
    
    if (!textMatch && !uniMatch && !courseMatch && !rawMatch && !qaMatch) return false;
  }
  
  return true;
}

/**
 * Calculate statistics from experiences array
 * Supports new OCR format with status field
 * @param {Array} experiences - Array of experience objects
 * @returns {Object} Statistics object
 */
export function calculateStats(experiences) {
  if (!Array.isArray(experiences)) {
    return { total: 0, approved: 0, rejected: 0, pending: 0, unknown: 0 };
  }
  
  return {
    total: experiences.length,
    approved: experiences.filter(e => e.status === 'approved').length,
    rejected: experiences.filter(e => e.status === 'rejected').length,
    pending: experiences.filter(e => e.status === 'pending').length,
    unknown: experiences.filter(e => !e.status || e.status === 'unknown').length
  };
}

/**
 * Get unique consulates/locations from experiences
 * @param {Array} experiences - Array of experience objects
 * @returns {Array} Array of unique locations
 */
export function getUniqueLocations(experiences) {
  if (!Array.isArray(experiences)) return [];
  
  const locations = experiences
    .map(e => e.consulate || e.location)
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
