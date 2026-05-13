/**
 * Experience Card Component
 * Displays individual visa experience
 */

import { escapeHtml, formatLocation, formatNumber, truncate } from '../utils/helpers.js';

/**
 * Get status badge HTML
 * @param {string} status - Experience status
 * @returns {string} Badge HTML
 */
function getStatusBadge(status) {
  if (!status || status === 'unknown') return '';
  
  const statusClasses = {
    approved: 'badge--status-approved',
    rejected: 'badge--status-rejected',
    pending: 'badge--status-pending'
  };
  
  const statusClass = statusClasses[status] || 'badge--status';
  
  return `
    <span class="badge badge--status ${statusClass}">
      ${escapeHtml(status)}
    </span>
  `;
}

/**
 * Get location badge HTML
 * @param {string} location - Experience location
 * @returns {string} Badge HTML
 */
function getLocationBadge(location) {
  if (!location || location === 'unknown') return '';
  
  return `
    <span class="badge badge--location">
      ${escapeHtml(formatLocation(location))}
    </span>
  `;
}

/**
 * Get rejection reason tag HTML
 * @param {string} reason - Rejection reason
 * @returns {string} Tag HTML
 */
function getRejectionTag(reason) {
  if (!reason) return '';
  
  return `
    <div class="card__footer">
      <span class="tag">
        ⚠️ ${escapeHtml(reason)}
      </span>
    </div>
  `;
}

/**
 * Create Experience Card HTML
 * @param {Object} experience - Experience data object
 * @param {number} index - Card index for animation delay
 * @returns {string} HTML string
 */
export function createExperienceCard(experience, index = 0) {
  const status = experience.categories?.status || 'unknown';
  const location = experience.categories?.location || 'unknown';
  const rejectionReason = experience.categories?.rejection_reason;
  
  // Determine card status class
  const cardStatusClass = status !== 'unknown' ? status : '';
  
  // Animation delay for staggered entrance
  const animationDelay = `${index * 50}ms`;
  
  return `
    <article 
      class="experience-card ${cardStatusClass}"
      style="animation-delay: ${animationDelay}"
      data-status="${escapeHtml(status)}"
      data-location="${escapeHtml(location)}"
    >
      <div class="card__header">
        <div class="card__title">
          <span class="author">${escapeHtml(experience.author || 'Anonymous')}</span>
          
          <div class="badges">
            ${getStatusBadge(status)}
            ${getLocationBadge(location)}
          </div>
        </div>
      </div>
      
      <div class="card__meta">
        ${experience.date ? `
          <span class="card__meta-item">
            📅 ${escapeHtml(experience.date)}
          </span>
        ` : ''}
        <span class="card__meta-item">
          📝 ${formatNumber(experience.length || 0)} chars
        </span>
      </div>
      
      <div class="content-area card__content">
        ${escapeHtml(experience.text || '')}
      </div>
      
      ${getRejectionTag(rejectionReason)}
    </article>
  `;
}

/**
 * Create Experience Card Element (DOM Element)
 * Alternative to HTML string for direct DOM manipulation
 * @param {Object} experience - Experience data
 * @returns {HTMLElement} Card element
 */
export function createExperienceCardElement(experience) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = createExperienceCard(experience);
  return wrapper.firstElementChild;
}
