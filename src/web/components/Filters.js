/**
 * Filters Component
 * Handles all filter inputs and events
 */

import { escapeHtml, debounce, formatLocation } from '../utils/helpers.js';
import { dataService } from '../services/dataService.js';

/**
 * Format consulate name for display
 * @param {string} consulate - Raw consulate string
 * @returns {string} Formatted consulate name
 */
function formatConsulate(consulate) {
  if (!consulate || consulate === 'unknown' || consulate === 'all') return 'All Consulates';
  return formatLocation(consulate);
}

/**
 * Create Filters HTML
 * @returns {string} HTML string
 */
export function createFilters() {
  const consulates = dataService.getAvailableConsulates();
  
  const consulateOptions = consulates.map(consulate => {
    const label = consulate === 'all' ? 'All Consulates' : formatConsulate(consulate);
    return `<option value="${escapeHtml(consulate)}">${escapeHtml(label)}</option>`;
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
            <label class="filter__label" for="filter-consulate">Consulate:</label>
            <select id="filter-consulate" class="filter__select" data-filter="consulate">
              ${consulateOptions}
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
    consulate: document.getElementById('filter-consulate')?.value || 'all',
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
  
  if (filters.consulate) {
    const consulateSelect = document.getElementById('filter-consulate');
    if (consulateSelect) consulateSelect.value = filters.consulate;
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
  const consulateSelect = document.getElementById('filter-consulate');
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
  consulateSelect?.addEventListener('change', handleSelectChange);
  searchInput?.addEventListener('input', debouncedSearch);
  
  // Return cleanup function
  return () => {
    statusSelect?.removeEventListener('change', handleSelectChange);
    consulateSelect?.removeEventListener('change', handleSelectChange);
    searchInput?.removeEventListener('input', debouncedSearch);
  };
}

/**
 * Reset all filters to default
 */
export function resetFilters() {
  setFilterValues({ status: 'all', consulate: 'all', search: '' });
}
