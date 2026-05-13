/**
 * Data Service
 * Handles all data fetching and transformation
 */

import { calculateStats, getUniqueLocations, matchesFilters } from '../utils/helpers.js';

/**
 * Data Service Class
 * Encapsulates data operations
 */
export class DataService {
  constructor() {
    this.data = null;
    this.experiences = [];
    this.cache = new Map();
  }
  
  /**
   * Initialize service with data
   * @param {Object} rawData - Raw data from source
   */
  initialize(rawData) {
    this.data = rawData;
    this.experiences = rawData?.experiences_only || [];
    this.cache.clear();
  }
  
  /**
   * Get all experiences
   * @returns {Array} Array of experience objects
   */
  getAllExperiences() {
    return [...this.experiences];
  }
  
  /**
   * Get filtered experiences
   * @param {Object} filters - Filter criteria
   * @returns {Array} Filtered experiences
   */
  getFilteredExperiences(filters = {}) {
    const cacheKey = JSON.stringify(filters);
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }
    
    const filtered = this.experiences.filter(exp => 
      matchesFilters(exp, filters)
    );
    
    // Limit cache size
    if (this.cache.size > 50) {
      this.cache.delete(this.cache.keys().next().value);
    }
    
    this.cache.set(cacheKey, filtered);
    return filtered;
  }
  
  /**
   * Get experience by ID (using index as ID)
   * @param {number} id - Experience ID
   * @returns {Object|null} Experience object or null
   */
  getExperienceById(id) {
    return this.experiences[id] || null;
  }
  
  /**
   * Get current statistics
   * @returns {Object} Statistics object
   */
  getStats() {
    return calculateStats(this.experiences);
  }
  
  /**
   * Get available locations for filtering
   * @returns {Array} Array of location strings
   */
  getAvailableLocations() {
    return ['all', ...getUniqueLocations(this.experiences)];
  }
  
  /**
   * Search experiences by keyword
   * @param {string} query - Search query
   * @returns {Array} Matching experiences
   */
  searchExperiences(query) {
    if (!query || !query.trim()) {
      return this.getAllExperiences();
    }
    
    return this.getFilteredExperiences({ search: query });
  }
  
  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }
}

// Create singleton instance
export const dataService = new DataService();
