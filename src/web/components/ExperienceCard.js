/**
 * Experience Card Component - Enhanced for OCR Data
 * Displays detailed visa interview experiences with Q&A
 */

import { escapeHtml, formatLocation, formatNumber } from '../utils/helpers.js';

/**
 * Get status badge HTML with color coding
 * @param {Object} experience - Experience data
 * @returns {string} Badge HTML
 */
function getStatusBadge(experience) {
  const status = experience.status || 'unknown';
  const displayStatus = experience.status_display || status;
  
  const statusClasses = {
    approved: 'badge--status-approved',
    rejected: 'badge--status-rejected',
    pending: 'badge--status-pending',
    unknown: 'badge--status'
  };
  
  const statusClass = statusClasses[status] || 'badge--status';
  
  // Add final outcome tooltip if available
  const tooltip = experience.final_outcome ? `title="${escapeHtml(experience.final_outcome)}"` : '';
  
  return `
    <span class="badge badge--status ${statusClass}" ${tooltip}>
      ${escapeHtml(displayStatus)}
    </span>
  `;
}

/**
 * Get consulate/location badge
 * @param {string} location - Experience location
 * @returns {string} Badge HTML
 */
function getLocationBadge(location) {
  if (!location || location === 'unknown') return '';
  
  return `
    <span class="badge badge--location">
      🏛️ ${escapeHtml(formatLocation(location))}
    </span>
  `;
}

/**
 * Get warning badge for manual review
 * @param {boolean} needsReview - Whether record needs review
 * @returns {string} Badge HTML
 */
function getReviewBadge(needsReview) {
  if (!needsReview) return '';
  
  return `
    <span class="badge badge--review" title="This record may need manual review">
      ⚠️ Review
    </span>
  `;
}

/**
 * Format Q&A pairs for display
 * @param {Array} qaList - Questions and answers
 * @returns {string} Formatted HTML
 */
function formatQA(qaList) {
  if (!Array.isArray(qaList) || qaList.length === 0) {
    return '<p class="qa-empty">No Q&A recorded</p>';
  }
  
  const items = qaList.slice(0, 5).map((qa, index) => {
    const question = escapeHtml(qa.question || '').trim();
    const answer = escapeHtml(qa.answer || '').trim();
    
    if (!question) return '';
    
    return `
      <div class="qa-item" style="animation-delay: ${index * 50}ms">
        <div class="qa-question">
          <span class="qa-label">Q:</span> ${question}
        </div>
        ${answer ? `
          <div class="qa-answer">
            <span class="qa-label">A:</span> ${answer}
          </div>
        ` : ''}
      </div>
    `;
  }).filter(Boolean).join('');
  
  return `
    <div class="qa-section">
      ${items}
      ${qaList.length > 5 ? `
        <div class="qa-more">+ ${qaList.length - 5} more Q&As</div>
      ` : ''}
    </div>
  `;
}

/**
 * Create Experience Card HTML
 * @param {Object} exp - Experience data object
 * @param {number} index - Card index for animation delay
 * @returns {string} HTML string
 */
export function createExperienceCard(exp, index = 0) {
  const university = exp.university || 'Unknown University';
  const course = exp.course || '';
  const consulate = exp.consulate || 'Unknown';
  
  // Animation delay for staggered entrance
  const animationDelay = `${index * 50}ms`;
  
  return `
    <article 
      class="experience-card ${exp.status || 'unknown'}"
      style="animation-delay: ${animationDelay}"
      data-status="${escapeHtml(exp.status || 'unknown')}"
      data-consulate="${escapeHtml(consulate.toLowerCase())}"
      data-id="${escapeHtml(exp.id || '')}"
    >
      <div class="card__header">
        <div class="card__title">
          <div class="university-info">
            <span class="university-name">${escapeHtml(university)}</span>
            ${course ? `<span class="course-name">${escapeHtml(course)}</span>` : ''}
          </div>
          
          <div class="badges">
            ${getStatusBadge(exp)}
            ${getLocationBadge(consulate)}
            ${getReviewBadge(exp.needs_manual_review)}
          </div>
        </div>
      </div>
      
      <div class="card__meta">
        ${exp.date ? `
          <span class="card__meta-item">
            📅 ${escapeHtml(exp.date)}
          </span>
        ` : ''}
        <span class="card__meta-item">
          📄 ${formatNumber(exp.text?.length || 0)} chars
        </span>
      </div>
      
      ${exp.profile ? `
        <div class="card__profile">
          <span class="profile-label">👤 Profile:</span> ${escapeHtml(exp.profile)}
        </div>
      ` : ''}
      
      <div class="content-area card__content">
        ${formatQA(exp.questions_answers)}
      </div>
      
      ${exp.raw_text ? `
        <div class="card__raw-text collapsed">
          <button class="raw-text-toggle" onclick="this.nextElementSibling.classList.toggle('collapsed'); this.textContent = this.nextElementSibling.classList.contains('collapsed') ? 'Show full experience' : 'Hide full experience'">
            Show full experience
          </button>
          <div class="raw-text-content collapsed">
            <pre>${escapeHtml(exp.raw_text)}</pre>
          </div>
        </div>
      ` : ''}
    </article>
  `;
}

/**
 * Create Experience Card Element (DOM Element)
 * @param {Object} experience - Experience data
 * @returns {HTMLElement} Card element
 */
export function createExperienceCardElement(experience) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = createExperienceCard(experience);
  return wrapper.firstElementChild;
}
