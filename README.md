# 🛂 Visa Experience Fetcher

> A modular web scraping tool for collecting and displaying F1 visa interview experiences from Telegram groups.

## 📋 Overview

**Visa Experience Fetcher** is a Python-based scraping tool that extracts F1 visa interview experiences from Telegram web groups and displays them in a clean, filterable web interface.

### Key Features

- 🤖 **Browser-based scraping** via Playwright (no API abuse)
- 🏷️ **Automatic categorization** (approved/rejected, location, rejection reason)
- 🔍 **Smart deduplication** across multiple groups
- 🌐 **Web viewer** with filtering and search
- 📝 **JSON export** for data portability

## 📊 Data Stats (Current)

| Metric | Count |
|--------|-------|
| Total Experiences | 12 |
| Approved | 4 |
| Rejected | 3 |
| Unknown Status | 5 |

### Location Breakdown

| Location | Count |
|----------|-------|
| Mumbai | 6 |
| Chennai | 2 |
| Hyderabad | 2 |
| Delhi | 1 |
| Unknown | 1 |

## 🗂️ Project Structure

```
visa-experience-fetcher/
├── src/
│   ├── core/           # Core scraping engine
│   ├── extractors/     # Message extractors
│   ├── utils/          # Helper utilities
│   └── web/            # Web viewer files
├── data/               # Scraped data storage
├── tests/              # Unit tests
├── docs/               # Documentation
├── scripts/            # Utility scripts
├── requirements.txt    # Python dependencies
├── README.md          # This file
└── LICENSE            # MIT License
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Playwright with Chromium

### Installation

```bash
# Clone the repository
git clone https://github.com/shahviraj222/visa-experience-fetcher.git
cd visa-experience-fetcher

# Create virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install Playwright browser
playwright install chromium
```

### Usage

#### 1. Scrape Visa Experiences

```bash
# Run the full scraper
python3 src/core/full_scraper.py
```

The scraper will:
- Navigate to Telegram Web
- Extract messages from configured groups
- Categorize by status, location, and rejection reason
- Save to `data/visa_experiences_<timestamp>.json`

#### 2. View Results Locally

```bash
# Start a simple HTTP server
python3 -m http.server 8080 --directory src/web

# Open in browser
open http://localhost:8080
```

The web viewer includes:
- Filter by status (Approved/Rejected)
- Filter by location (Mumbai, Chennai, etc.)
- Keyword search
- Color-coded cards (Green = Approved, Red = Rejected)

## 🏗️ Architecture

### Low-Level Design

```
┌─────────────────────────────────────────────────────────────┐
│                    Visa Experience Fetcher                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌────────────┐  │
│  │   Browser    │───▶│   Message    │───▶│  Category  │  │
│  │   (Playwright)│    │   Extractor  │    │  Engine    │  │
│  └──────────────┘    └──────────────┘    └────────────┘  │
│         │                   │                   │          │
│         ▼                   ▼                   ▼          │
│  ┌────────────────────────────────────────────────────────┐│
│  │                   Data Layer                           ││
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐     ││
│  │  │ Raw JSON │  │  Utils   │  │ Deduplication    │     ││
│  │  │ Storage  │  │ Helpers  │  │ Engine           │     ││
│  │  └──────────┘  └──────────┘  └──────────────────┘     ││
│  └────────────────────────────────────────────────────────┘│
│         │                                                  │
│         ▼                                                  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │                  Web Viewer                         │  │
│  │  ┌──────────┐  ┌──────────┐  ┌────────────────┐    │  │
│  │  │  HTML/   │  │  Filter  │  │  Search/       │    │  │
│  │  │   CSS    │  │  Widgets │  │  Stats         │    │  │
│  │  └──────────┘  └──────────┘  └────────────────┘    │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Module Responsibilities

| Module | Responsibility |
|--------|----------------|
| `core/scraper.py` | Base scraper class with common methods |
| `core/full_scraper.py` | Full scrape with scrolling and deduplication |
| `extractors/` | Platform-specific message extractors |
| `utils/categorizer.py` | Automatic categorization logic |
| `utils/deduplicator.py` | Text fingerprint deduplication |
| `web/` | Static web viewer files |

## 📁 Data Schema

```json
{
  "scraped_at": "2026-05-12T19:32:05",
  "total_messages": 45,
  "visa_experiences": 12,
  "experiences_only": [
    {
      "author": "UserName",
      "date": "May 10, 2026",
      "text": "Full interview experience text...",
      "length": 1250,
      "categories": {
        "is_experience": true,
        "status": "approved",
        "location": "mumbai",
        "rejection_reason": null
      }
    }
  ]
}
```

## 🧪 Testing

```bash
# Run all tests
python3 -m pytest tests/

# Run specific test
python3 -m pytest tests/test_categorizer.py
```

## 📖 Documentation

- [Architecture Overview](docs/architecture.md)
- [Adding New Extractors](docs/adding-extractors.md)
- [Web Viewer Customization](docs/web-viewer.md)

## 🤝 Contributing

Contributions welcome! Please follow the existing code style and add tests for new features.

## 📜 License

MIT License - see [LICENSE](LICENSE) file.

## 🙏 Acknowledgments

- Data collected from Telegram groups (with permission)
- Built with [Playwright](https://playwright.dev/)
- Inspired by the need for accessible visa information

## 📧 Contact

For questions or suggestions, open an issue on GitHub.

---

**Maintained by:** Viraj Shah  
**Last Updated:** May 2026
