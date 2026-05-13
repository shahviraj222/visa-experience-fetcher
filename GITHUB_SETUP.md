# GitHub Setup Instructions

## Creating the Remote Repository

Since this is a new repository, you need to create it on GitHub before pushing.

### Option 1: Using GitHub Web Interface

1. Go to https://github.com/new
2. Enter repository name: `visa-experience-fetcher`
3. Add description: "A modular web scraping tool for collecting F1 visa interview experiences"
4. Choose: Public repository
5. Do NOT initialize with README (we already have one)
6. Click "Create repository"

### Option 2: Using GitHub CLI (if installed)

```bash
gh repo create visa-experience-fetcher --public --description "A modular web scraping tool for collecting F1 visa interview experiences"
```

## Pushing the Code

After creating the repository, push the code:

```bash
cd ~/Desktop/visa-experience-fetcher
git remote add origin https://github.com/shahviraj222/visa-experience-fetcher.git
git push -u origin main
```

## Verification

Visit https://github.com/shahviraj222/visa-experience-fetcher to verify the upload.

## Repository Settings

Recommended settings after creation:
- Enable Issues for bug tracking
- Enable Projects for feature planning
- Add topics: `visa`, `scraper`, `telegram`, `python`, `playwright`, `f1-visa`
