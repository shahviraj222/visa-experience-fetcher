/**
 * Header Component
 * Displays app title and statistics
 */

import { formatNumber } from '../utils/helpers.js';
import { dataService } from '../services/dataService.js';

/**
 * Create Header HTML
 * @returns {string} HTML string
 */
export function createHeader() {
  const stats = dataService.getStats();
  
  return `
    <header class="app-header">
      <div class="container">
        <h1 class="app-header__title">
          <span class="app-header__icon">🎓</span>
          F1 Visa Interview Experiences
        </h1>
        <p class="app-header__subtitle">
          Real experiences from students who attended US F1 visa interviews
        </p>
        
        <div class="stats">
          <div class="stat">
            <div class="stat__value" data-stat="total">${formatNumber(stats.total)}</div>
            <div class="stat__label">Total</div>
          </div>
          
          <div class="stat">
            <div class="stat__value" data-stat="approved">${formatNumber(stats.approved)}</div>
            <div class="stat__label">Approved</div>
          </div>
          
          <div class="stat">
            <div class="stat__value" data-stat="rejected">${formatNumber(stats.rejected)}</div>
            <div class="stat__label">Rejected</div>
          </div>
        </div>
      </div>
    </header>
  `;
}

/**
 * Update header statistics
 * Updates only the numbers to avoid re-rendering entire header
 */
export function updateHeaderStats() {
  const stats = dataService.getStats();
  
  const statElements = document.querySelectorAll('[data-stat]');
  statElements.forEach(el => {
    const statName = el.getAttribute('data-stat');
    if (stats[statName] !== undefined) {
      el.textContent = formatNumber(stats[statName]);
    }
  });
}
