/**
 * Visa Experience Fetcher - Main Application
 * Entry point for the web viewer
 */

import { 
  createHeader, 
  createFilters, 
  createExperienceList, 
  createFooter,
  updateExperienceList,
  onFilterChange,
  getFilterValues
} from './components/index.js';

import { dataService } from './services/index.js';

/**
 * Application Class
 * Main application controller
 */
class VisaExperienceApp {
  constructor() {
    this.container = null;
    this.experiencesContainer = null;
  }

  /**
   * Initialize the application
   */
  async init() {
    // Get main container
    this.container = document.getElementById('app');
    
    if (!this.container) {
      console.error('App container not found');
      return;
    }

    // Initialize data service
    if (typeof VISA_DATA_NEW !== 'undefined') {
      // Use new OCR data if available
      dataService.initialize(VISA_DATA_NEW);
    } else if (typeof VISA_DATA !== 'undefined') {
      // Fallback to old data
      dataService.initialize(VISA_DATA);
    } else {
      console.error('No visa data found');
      this.renderError('Failed to load visa data');
      return;
    }

    // Render initial UI
    this.render();
    
    // Setup event listeners
    this.setupEventListeners();
    
    console.log('✅ Visa Experience App initialized');
  }

  /**
   * Render the application
   */
  render() {
    const experiences = dataService.getAllExperiences();
    
    this.container.innerHTML = `
      ${createHeader()}
      ${createFilters()}
      
      <main class="main-content">
        <div class="container">
          <div id="experiences-container">
            ${createExperienceList(experiences)}
          </div>
        </div>
      </main>
      
      ${createFooter()}
    `;

    // Store reference to experiences container
    this.experiencesContainer = document.getElementById('experiences-container');
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Subscribe to filter changes
    const unsubscribe = onFilterChange((filters) => {
      this.handleFilterChange(filters);
    });

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
      if (unsubscribe) unsubscribe();
    });
  }

  /**
   * Handle filter changes
   * @param {Object} filters - Current filter values
   */
  handleFilterChange(filters) {
    // Get filtered experiences
    const filtered = dataService.getFilteredExperiences(filters);
    
    // Update UI
    updateExperienceList(this.experiencesContainer, filtered);
  }

  /**
   * Render error state
   * @param {string} message - Error message
   */
  renderError(message) {
    if (!this.container) return;
    
    this.container.innerHTML = `
      <div class="error-state">
        <h2>Error</h2>
        <p>${message}</p>
      </div>
    `;
  }
}

// Initialize app when DOM is ready
function initApp() {
  const app = new VisaExperienceApp();
  app.init();
}

// Check if DOM is already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Export for potential external use
export { VisaExperienceApp };
