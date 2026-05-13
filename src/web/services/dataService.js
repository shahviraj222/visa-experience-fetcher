/**
 * Data Service - Enhanced for OCR JSON Data
 * Handles all data fetching and transformation
 */

import { calculateStats, getUniqueLocations, matchesFilters } from '../utils/helpers.js';

/**
 * Data Service Class
 * Encapsulates data operations with support for new OCR format
 */
export class DataService {
  constructor() {
    this.data = null;
    this.experiences = [];
    this.cache = new Map();
    this.isNewFormat = false;
  }
  
  /**
   * Initialize service with data
   * @param {Object} rawData - Raw data from source (either old or new format)
   */
  initialize(rawData) {
    if (!rawData) {
      console.error('No data provided');
      return;
    }
    
    // Detect format
    this.isNewFormat = this.detectNewFormat(rawData);
    
    if (this.isNewFormat) {
      // New format: { metadata: {...}, experiences: [...] }
      this.data = rawData;
      this.experiences = rawData.experiences || [];
      console.log('✅ New OCR format detected:', rawData.metadata?.total_records || this.experiences.length, 'records');
    } else {
      // Old format: { experiences_only: [...] }
      this.data = rawData;
      this.experiences = rawData.experiences_only || [];
      console.log('✅ Old format detected:', this.experiences.length, 'records');
      
      // Convert old format to new for consistency
      this.experiences = this.experiences.map(this.convertOldToNew);
    }
    
    this.cache.clear();
  }
  
  /**
   * Detect if data is in new OCR format
   * @param {Object} data - Data to check
   * @returns {boolean} True if new format
   */
  detectNewFormat(data) {
    return data && 
           (data.experiences !== undefined || 
            (data.metadata !== undefined && data.metadata.source !== undefined));
  }
  
  /**
   * Convert old format experience to new format
   * @param {Object} old - Old format experience
   * @returns {Object} New format experience
   */
  convertOldToNew(old) {
    const categories = old.categories || {};
    
    return {
      id: old.id || `old_${Math.random().toString(36).substr(2, 9)}`,
      date: old.date || 'Unknown',
      university: categories.university || old.university || 'Unknown',
      course: old.course || '',
      consulate: categories.location || 'Unknown',
      status: categories.status || 'unknown',
      status_display: categories.status?.replace('_', ' ').title() || 'Unknown',
      final_outcome: '',
      profile: '',
      text: old.text || '',
      raw_text: old.text || '',
      questions_answers: [],
      dialogue_events: [],
      needs_manual_review: false
    };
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
   * Get experience by ID
   * @param {string} id - Experience ID
   * @returns {Object|null} Experience object or null
   */
  getExperienceById(id) {
    return this.experiences.find(e => e.id === id) || null;
  }
  
  /**
   * Get current statistics
   * @returns {Object} Statistics object
   */
  getStats() {
    if (this.isNewFormat && this.data?.metadata?.status_counts) {
      // Use pre-calculated stats from metadata
      const counts = this.data.metadata.status_counts;
      return {
        total: this.experiences.length,
        approved: counts.approved || 0,
        rejected: counts.rejected || 0,
        pending: counts.administrative_processing_221g || 
                 counts.pending || 
                 this.experiences.filter(e => e.status === 'pending').length,
        unknown: counts.unknown || 0
      };
    }
    
    return calculateStats(this.experiences);
  }
  
  /**
   * Get available consulates for filtering
   * @returns {Array} Array of consulate names
   */
  getAvailableConsulates() {
    if (this.isNewFormat && this.data?.metadata?.consulate_counts) {
      return ['all', ...Object.keys(this.data.metadata.consulate_counts)];
    }
    
    return ['all', ...getUniqueLocations(this.experiences)];
  }
  
  /**
   * Get experiences grouped by final outcome
   * @returns {Object} Grouped experiences
   */
  getExperiencesByOutcome() {
    const outcomes = {
      approved: [],
      rejected: [],
      pending: [],
      unknown: []
    };
    
    this.experiences.forEach(exp => {
      const status = exp.status || 'unknown';
      if (outcomes[status]) {
        outcomes[status].push(exp);
      } else {
        outcomes.unknown.push(exp);
      }
    });
    
    return outcomes;
  }
  
  /**
   * Get experiences needing manual review
   * @returns {Array} Experiences flagged for review
   */
  getExperiencesNeedingReview() {
    return this.experiences.filter(e => e.needs_manual_review);
  }
  
  /**
   * Search experiences by keyword (full-text)
   * @param {string} query - Search query
   * @returns {Array} Matching experiences
   */
  searchExperiences(query) {
    if (!query || !query.trim()) {
      return this.getAllExperiences();
    }
    
    const searchLower = query.toLowerCase();
    
    return this.experiences.filter(exp => {
      // Search in university name
      if (exp.university?.toLowerCase().includes(searchLower)) return true;
      
      // Search in course
      if (exp.course?.toLowerCase().includes(searchLower)) return true;
      
      // Search in raw text
      if (exp.raw_text?.toLowerCase().includes(searchLower)) return true;
      
      // Search in questions
      if (exp.questions_answers?.some(qa => 
        qa.question?.toLowerCase().includes(searchLower) ||
        qa.answer?.toLowerCase().includes(searchLower)
      )) return true;
      
      return false;
    });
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
