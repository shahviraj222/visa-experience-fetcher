"""
Core module for Visa Experience Fetcher.
Contains base scraper classes and main scraping logic.
"""

from .scraper import TelegramScraper
from .full_scraper import FullTelegramScraper

__all__ = ['TelegramScraper', 'FullTelegramScraper']
