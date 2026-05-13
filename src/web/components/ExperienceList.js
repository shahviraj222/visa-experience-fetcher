/**
 * Experience List Component
 * Renders list of experience cards with empty state
 */

import { createExperienceCard } from './ExperienceCard.js';
import { escapeHtml } from '../utils/helpers.js';

/**
 * Create empty state HTML
 * @returns {string} HTML string
 */
function createEmptyState() {
  return `
    <div class="empty-state">
      <div class="empty-state__icon">🔍</div>
      <h3 class="empty-state__title">No experiences found</h3>
      <p class="empty-state__description">
        Try adjusting your filters or search terms.
      </p>
    </div>
  `;
}

/**
 * Create loading state HTML
 * @returns {string} HTML string
 */
function createLoadingState() {
  return `
    <div class="loading">
      <p>Loading experiences...</p>
    </div>
  `;
}

/**
 * Create Experience List HTML
 * @param {Array} experiences - Array of experience objects
 * @param {Object} options - Render options
 * @returns {string} HTML string
 */
export function createExperienceList(experiences, options = {}) {
  const { loading = false, empty = false } = options;
  
  if (loading) {
    return `
      <div class="experience-list">
        ${createLoadingState()}
      </div>
    `;
  }
  
  if (empty || !experiences || experiences.length === 0) {
    return `
      <div class="experience-list">
        ${createEmptyState()}
      </div>
    `;
  }
  
  const cards = experiences
    .map((exp, index) => createExperienceCard(exp, index))
    .join('');
  
  return `
    <div class="experience-list">
      <div class="experience-grid">
        ${cards}
      </div>
      
      <div class="experience-list__footer">
        <p class="experience-count">
          Showing <strong>${experiences.length}</strong> experience${experiences.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  `;
}

/**
 * Update experience list container
 * @param {HTMLElement} container - Container element
 * @param {Array} experiences - Experiences to render
 */
export function updateExperienceList(container, experiences) {
  if (!container) return;
  
  container.innerHTML = createExperienceList(experiences, { 
    empty: experiences.length === 0 
  });
}

/**
 * Clear experience list
 * @param {HTMLElement} container - Container element
 */
export function clearExperienceList(container) {
  if (!container) return;
  container.innerHTML = createLoadingState();
}
