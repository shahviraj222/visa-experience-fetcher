/**
 * Footer Component
 * App footer with attribution and info
 */

/**
 * Create Footer HTML
 * @returns {string} HTML string
 */
export function createFooter() {
  const currentYear = new Date().getFullYear();
  
  return `
    <footer class="app-footer">
      <div class="container">
        <div class="footer__content">
          <p class="footer__text">
            Data collected from Telegram groups with permission <span class="footer__divider">|</span> 
            Last updated: May ${currentYear}
          </p>
          
          <p class="footer__disclaimer">
            For informational purposes only. Results may vary.
          </p>
        </div>
      </div>
    </footer>
  `;
}
