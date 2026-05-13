/**
 * Filters Component
 * Handles all filter inputs and events
 */

import { escapeHtml, debounce, formatLocation } from '../utils/helpers.js';
import { dataService } from '../services/dataService.js';

/**
 * Create Filters HTML
 * @returns {string} HTML string
 */
export function createFilters() {
  const locations = dataService.getAvailableLocations();
  
  const locationOptions = locations.map(loc => {
    const label = loc === 'all' ? 'All Locations' : formatLocation(loc);
    return `<option value="${escapeHtml(loc)}">${escapeHtml(label)}</option>`;
  }).join('');
  
  return `
    <div class="filters-container">
      <div class="container">
        <div class="filters">
          
          <div class="filter">
            <label class="filter__label" for="filter-status">Status:</label>
            <select id="filter-status" class="filter__select" data-filter="status">
              <option value="all">All</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          
          <div class="filter">
            <label class="filter__label" for="filter-location">Location:</label>
            <select id="filter-location" class="filter__select" data-filter="location">
              ${locationOptions}
            </select>
          </div>
          
          <div class="filter filter--search">
            <label class="filter__label" for="filter-search">Search:</label>
            <input 
              type="text" 
              id="filter-search" 
              class="filter__input"
              data-filter="search"
              placeholder="Keywords..."
              autocomplete="off"
            >
          </div>
          
        </div>
      </div>
    </div>
  `;
}

/**
 * Get current filter values
 * @returns {Object} Current filter state
 */
export function getFilterValues() {
  return {
    status: document.getElementById('filter-status')?.value || 'all',
    location: document.getElementById('filter-location')?.value || 'all',
    search: document.getElementById('filter-search')?.value || ''
  };
}

/**
 * Set filter values programmatically
 * @param {Object} filters - Filter values to set
 */
export function setFilterValues(filters = {}) {
  if (filters.status) {
    const statusSelect = document.getElementById('filter-status');
    if (statusSelect) statusSelect.value = filters.status;
  }
  
  if (filters.location) {
    const locationSelect = document.getElementById('filter-location');
    if (locationSelect) locationSelect.value = filters.location;
  }
  
  if (filters.search !== undefined) {
    const searchInput = document.getElementById('filter-search');
    if (searchInput) searchInput.value = filters.search;
  }
}

/**
 * Subscribe to filter changes
 * @param {Function} callback - Function to call when filters change
 * @returns {Function} Unsubscribe function
 */
export function onFilterChange(callback) {
  const statusSelect = document.getElementById('filter-status');
  const locationSelect = document.getElementById('filter-location');
  const searchInput = document.getElementById('filter-search');
  
  // Debounced search handler
  const debouncedSearch = debounce(() => {
    callback(getFilterValues());
  }, 150);
  
  // Immediate handlers for select changes
  const handleSelectChange = () => {
    callback(getFilterValues());
  };
  
  // Attach listeners
  statusSelect?.addEventListener('change', handleSelectChange);
  locationSelect?.addEventListener('change', handleSelectChange);
  searchInput?.addEventListener('input', debouncedSearch);
  
  // Return cleanup function
  return () => {
    statusSelect?.removeEventListener('change', handleSelectChange);
    locationSelect?.removeEventListener('change', handleSelectChange);
    searchInput?.removeEventListener('input', debouncedSearch);
  };
}

/**
 * Reset all filters to default
 */
export function resetFilters() {
  setFilterValues({ status: 'all', location: 'all', search: '' });
}
