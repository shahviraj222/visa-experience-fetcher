# Web Viewer - Visa Experience Fetcher

## Architecture Overview

The web viewer uses a **modular component-based architecture** inspired by React patterns, implemented with vanilla JavaScript ES6 modules.

```
web/
├── index.html              # Main HTML entry point
├── app.js                  # Main application controller
├── components/             # Reusable UI components
│   ├── Header.js          # App header with stats
│   ├── Filters.js         # Filter inputs
│   ├── ExperienceCard.js  # Individual card
│   ├── ExperienceList.js  # List container
│   └── Footer.js          # App footer
├── services/              # Business logic
│   └── dataService.js     # Data operations
├── utils/                 # Helper functions
│   ├── helpers.js         # Formatting utilities
│   └── constants.js       # App constants
├── styles/                # CSS architecture
│   ├── variables.css      # Design tokens
│   ├── base.css          # Reset & base
│   ├── components.css    # Component styles
│   └── app.css           # Layout styles
└── data/                  # Data files
    └── data.js           # Experience data
```

## Component Pattern

Each component follows this pattern:

```javascript
// Component file
export function createComponent(props) {
  return `
    <div class="component">
      ${props.content}
    </div>
  `;
}

export function updateComponent(element, data) {
  // DOM manipulation
}

export function onComponentEvent(callback) {
  // Event subscription
  return () => { /* unsubscribe */ };
}
```

## Key Concepts

### 1. Component Composition
Components are composed together in `app.js`:

```javascript
import { createHeader } from './components/Header.js';
import { createFilters } from './components/Filters.js';
import { createExperienceList } from './components/ExperienceList.js';
```

### 2. Data Flow
- **One-way data flow**: Data → Components → DOM
- **DataService**: Centralized data management with caching
- **State updates**: Trigger re-renders of affected components

### 3. Event Handling
- **Event delegation** where possible
- **Cleanup functions** for subscriptions
- **Debounced** input handlers

### 4. Styling Architecture
- **CSS Variables** for theming
- **BEM naming** convention
- **Mobile-first** responsive design

## Adding a New Component

1. Create file in `components/ComponentName.js`
2. Export `createComponentName` function
3. Add styles to `styles/components.css`
4. Export from `components/index.js`
5. Import and use in `app.js`

## Development

### Running locally

```bash
# From project root
cd src/web
python3 -m http.server 8080

# Or with Node.js
npx serve .
```

### File organization principles

- **Single Responsibility**: One component per file
- **Cohesion**: Related code stays together
- **Reusability**: Components are pure functions
- **Testability**: Easy to unit test

## Future Enhancements

- Add React/Vue migration path
- Implement virtual scrolling for large datasets
- Add PWA support
- Add dark mode toggle
