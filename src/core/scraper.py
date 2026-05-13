#!/usr/bin/env python3
"""
Base Telegram Web Chat Scraper for F1 Visa Experiences.
Provides foundation classes and utilities for message extraction.
"""

import json
import re
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple


class TelegramScraper:
    """
    Base scraper class for extracting F1 visa experiences from Telegram Web.
    
    This class provides:
    - Message extraction via JavaScript injection
    - Automatic categorization of visa-related messages
    - Data persistence to JSON
    - Summary statistics generation
    
    Attributes:
        output_dir (Path): Directory for storing scraped data
        messages (List[Dict]): List of extracted messages
        visa_keywords (List[str]): Keywords for filtering visa-related content
    """
    
    # Keywords to identify visa-related messages
    VISA_KEYWORDS = [
        'visa', 'interview', 'approved', 'rejected', 'consulate', 'embassy',
        'f1', 'student', 'sevis', 'ds160', 'i20', '212f', 'admin processing',
        'counter', '221g', '214b', 'green slip', 'blue slip', 'pink slip'
    ]
    
    def __init__(self, output_dir: str = "data") -> None:
        """
        Initialize the scraper.
        
        Args:
            output_dir: Directory path for storing output files
        """
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        self.messages: List[Dict[str, Any]] = []
    
    def get_extraction_script(self) -> str:
        """
        Generate JavaScript code for extracting messages from Telegram Web.
        
        This script runs in the browser console to extract message data
        including author, text, timestamp, and metadata.
        
        Returns:
            JavaScript code string for message extraction
        """
        return """
        (() => {
            const messages = [];
            const messageElements = document.querySelectorAll('.message');
            
            messageElements.forEach((msg, index) => {
                try {
                    // Extract text content from various possible selectors
                    const textElement = msg.querySelector('.message-text') || 
                                       msg.querySelector('.text-content') ||
                                       msg.querySelector('.bubble-content');
                    const text = textElement ? textElement.innerText.trim() : '';
                    
                    // Skip empty messages
                    if (!text) return;
                    
                    // Extract author name
                    const authorElement = msg.querySelector('.sender-info .peer-title') ||
                                         msg.querySelector('.message-author') ||
                                         msg.querySelector('[data-peer-id]');
                    const author = authorElement ? authorElement.innerText.trim() : 'Unknown';
                    
                    // Extract timestamp
                    const timeElement = msg.querySelector('.message-time') ||
                                       msg.querySelector('time') ||
                                       msg.querySelector('.timestamp');
                    const timestamp = timeElement ? timeElement.innerText.trim() : '';
                    const isoTimestamp = timeElement ? timeElement.getAttribute('datetime') || '' : '';
                    
                    // Check if message is from admin
                    const isAdmin = msg.classList.contains('is-admin') || 
                                   msg.querySelector('.admin-badge') !== null ||
                                   author.toLowerCase().includes('admin');
                    
                    // Check if message is a reply
                    const replyElement = msg.querySelector('.reply');
                    const replyTo = replyElement ? replyElement.innerText.trim() : null;
                    
                    // Check for media attachments
                    const hasMedia = msg.querySelector('.media-container, .photo, .video, .document') !== null;
                    
                    messages.push({
                        id: `msg_${index}`,
                        author: author,
                        text: text,
                        timestamp: timestamp,
                        isoTimestamp: isoTimestamp,
                        isAdmin: isAdmin,
                        replyTo: replyTo,
                        hasMedia: hasMedia
                    });
                } catch (e) {
                    console.error('Error parsing message:', e);
                }
            });
            
            return {
                total: messages.length,
                messages: messages
            };
        })()
        """
    
    def get_scroll_script(self) -> str:
        """
        Generate JavaScript code for scrolling to load more messages.
        
        Returns:
            JavaScript code string for scrolling
        """
        return """
        (() => {
            const scrollContainer = document.querySelector('.chat-background') || 
                                   document.querySelector('.messages-container') ||
                                   document.querySelector('.scrollable-y') ||
                                   window;
            
            const oldScrollTop = scrollContainer.scrollTop || scrollContainer.scrollY || 0;
            scrollContainer.scrollTo(0, 0);
            
            return {
                scrolled: true,
                oldScrollTop: oldScrollTop
            };
        })()
        """
    
    def is_visa_related(self, message_text: str) -> bool:
        """
        Check if a message contains visa-related keywords.
        
        Args:
            message_text: The message content to analyze
            
        Returns:
            True if message contains visa-related keywords
        """
        text_lower = message_text.lower()
        return any(keyword in text_lower for keyword in self.VISA_KEYWORDS)
    
    def categorize_experience(self, message_text: str) -> Dict[str, Any]:
        """
        Categorize a visa experience message by type, location, and outcome.
        
        Analyzes message text to extract:
        - Visa status (approved/rejected/admin processing)
        - Interview location (consulate)
        - Rejection reason (if applicable)
        - Presence of tips/advice
        
        Args:
            message_text: The full message text
            
        Returns:
            Dictionary containing categorization results
        """
        text_lower = message_text.lower()
        
        categories = {
            'status': None,
            'location': None,
            'rejection_reason': None,
            'has_tips': False
        }
        
        # Detect visa status
        if any(word in text_lower for word in ['approved', 'accepted', 'granted', 'visa issued']):
            categories['status'] = 'approved'
        elif any(word in text_lower for word in ['rejected', 'denied', 'refused']):
            categories['status'] = 'rejected'
        elif '221g' in text_lower:
            categories['status'] = 'admin_processing'
        elif 'admin processing' in text_lower or 'ap ' in text_lower:
            categories['status'] = 'admin_processing'
        
        # Detect interview location (common US consulates in India)
        consulates = ['mumbai', 'delhi', 'chennai', 'hyderabad', 'kolkata']
        for consulate in consulates:
            if consulate in text_lower:
                categories['location'] = consulate
                break
        
        # Detect specific rejection reasons
        rejection_patterns = [
            ('214b', '214b - Immigration intent'),
            ('212f', '212f - Presidential proclamation'),
            ('221g', '221g - Administrative processing'),
            ('financial', 'Financial documentation'),
            ('funding', 'Funding/sponsorship'),
            ('english', 'English communication'),
            ('communication', 'Communication skills'),
            ('academics', 'Academic credentials'),
            ('gre', 'GRE/TOEFL scores'),
            ('sponsor', 'Sponsor credibility')
        ]
        
        for pattern, reason in rejection_patterns:
            if pattern in text_lower:
                categories['rejection_reason'] = reason
                break
        
        # Detect presence of tips/advice
        tip_keywords = ['tip', 'suggestion', 'advice', 'recommend', 'prepare', 
                       'my advice', 'suggest', 'helpful', 'remember']
        categories['has_tips'] = any(word in text_lower for word in tip_keywords)
        
        return categories
    
    def save_messages(self, messages: List[Dict], filename: Optional[str] = None) -> Path:
        """
        Save scraped messages to JSON file.
        
        Args:
            messages: List of message dictionaries
            filename: Optional custom filename (default: auto-generated timestamp)
            
        Returns:
            Path to the saved file
        """
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"visa_experiences_{timestamp}.json"
        
        output_path = self.output_dir / filename
        
        # Filter for visa-related messages
        visa_messages = [msg for msg in messages if self.is_visa_related(msg.get('text', ''))]
        
        # Build output data structure
        data = {
            "scraped_at": datetime.now().isoformat(),
            "total_messages": len(messages),
            "visa_related_messages": len(visa_messages),
            "all_messages": messages,
            "visa_experiences": visa_messages
        }
        
        # Write to file with proper encoding
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        print(f"✓ Saved {len(messages)} messages ({len(visa_messages)} visa-related) to {output_path}")
        return output_path
    
    def generate_summary(self, filepath: Path) -> Dict[str, Any]:
        """
        Generate summary statistics from scraped data file.
        
        Args:
            filepath: Path to the JSON data file
            
        Returns:
            Dictionary containing summary statistics
        """
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        messages = data.get('visa_experiences', [])
        
        stats = {
            'total_experiences': len(messages),
            'approved': 0,
            'rejected': 0,
            'admin_processing': 0,
            'unknown_status': 0,
            'locations': {},
            'rejection_reasons': []
        }
        
        for msg in messages:
            categories = self.categorize_experience(msg.get('text', ''))
            
            # Count by status
            if categories['status'] == 'approved':
                stats['approved'] += 1
            elif categories['status'] == 'rejected':
                stats['rejected'] += 1
            elif categories['status'] == 'admin_processing':
                stats['admin_processing'] += 1
            else:
                stats['unknown_status'] += 1
            
            # Count by location
            if categories['location']:
                loc = categories['location']
                stats['locations'][loc] = stats['locations'].get(loc, 0) + 1
            
            # Collect rejection reasons
            if categories['rejection_reason']:
                stats['rejection_reasons'].append(categories['rejection_reason'])
        
        return stats
    
    def print_summary(self, stats: Dict[str, Any]) -> None:
        """
        Print formatted summary statistics to console.
        
        Args:
            stats: Summary statistics dictionary
        """
        print("\n" + "=" * 50)
        print("📊 SCRAPING SUMMARY")
        print("=" * 50)
        print(f"Total Experiences: {stats['total_experiences']}")
        print(f"  ✓ Approved: {stats['approved']}")
        print(f"  ✗ Rejected: {stats['rejected']}")
        print(f"  ⏳ Admin Processing: {stats['admin_processing']}")
        print(f"  ❓ Unknown: {stats['unknown_status']}")
        
        if stats['locations']:
            print("\n📍 Location Breakdown:")
            for loc, count in sorted(stats['locations'].items(), key=lambda x: -x[1]):
                print(f"  • {loc.title()}: {count}")
        
        if stats['rejection_reasons']:
            print("\n⚠️  Common Rejection Reasons:")
            for reason in set(stats['rejection_reasons']):
                print(f"  • {reason}")
        
        print("=" * 50)


if __name__ == "__main__":
    # Example usage
    scraper = TelegramScraper()
    print("Visa Experience Scraper initialized")
    print("Use with browser automation for actual scraping")
