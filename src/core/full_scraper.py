#!/usr/bin/env python3
"""
Full Telegram Scraper with Scroll Support.
Provides complete message extraction with automatic scrolling and deduplication.
"""

import subprocess
import time
import re
from pathlib import Path
from datetime import datetime
from typing import List, Dict, Any, Tuple, Optional


class FullTelegramScraper:
    """
    Full-featured scraper that scrolls through chat history and extracts all messages.
    
    Features:
    - Automatic scrolling to load historical messages
    - Message deduplication using text fingerprints
    - Experience categorization
    - Statistics generation
    
    Attributes:
        output_dir (Path): Directory for storing output files
        all_messages (List[Dict]): Accumulated messages from all scroll cycles
        seen_texts (Set[str]): Fingerprints of seen messages for deduplication
    """
    
    def __init__(self, output_dir: str = "data") -> None:
        """
        Initialize the full scraper.
        
        Args:
            output_dir: Directory path for storing output files
        """
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.all_messages: List[Dict[str, Any]] = []
        self.seen_texts: set = set()
    
    def get_page_snapshot(self) -> str:
        """
        Get current browser page content using OpenClaw browser snapshot.
        
        Returns:
            Raw page content as string
        """
        result = subprocess.run(
            "openclaw browser snapshot",
            shell=True, 
            capture_output=True, 
            text=True
        )
        return result.stdout
    
    def scroll_to_load_more(self, scroll_count: int = 3) -> None:
        """
        Scroll up to trigger loading of older messages.
        
        Uses PageUp key multiple times with delays to allow content to load.
        
        Args:
            scroll_count: Number of PageUp presses to perform
        """
        for _ in range(scroll_count):
            subprocess.run(
                "openclaw browser press PageUp",
                shell=True,
                capture_output=True
            )
            time.sleep(1)  # Allow content to load
    
    def parse_messages_from_snapshot(self, snapshot_text: str) -> List[Dict[str, Any]]:
        """
        Extract message data from page snapshot text.
        
        Parses snapshot content to identify:
        - Message dates
        - Author names
        - Message text content
        
        Args:
            snapshot_text: Raw snapshot text from browser
            
        Returns:
            List of parsed message dictionaries
        """
        messages = []
        lines = snapshot_text.split('\n')
        
        # State variables for parsing
        current_date: Optional[str] = None
        current_author: Optional[str] = None
        current_texts: List[str] = []
        
        i = 0
        while i < len(lines):
            line = lines[i]
            
            # Extract date line
            date_match = re.search(r'\[cursor=pointer\]: ([A-Za-z]+ \d{1,2},? \d{4})', line)
            if date_match:
                current_date = date_match.group(1)
                i += 1
                continue
            
            # Extract author name
            author_match = re.search(r'generic "([^"]+)" \[ref=e\d+\]', line)
            if author_match:
                # Save previous message if exists
                if current_author and current_texts:
                    text = '\n'.join(current_texts)
                    if len(text) > 50:  # Filter out short messages
                        messages.append({
                            'author': current_author,
                            'date': current_date,
                            'text': text,
                            'length': len(text)
                        })
                
                # Start new message
                current_author = author_match.group(1)
                current_texts = []
                i += 1
                continue
            
            # Extract text content
            text_match = re.search(r'^\s+- text: "(.*)"$', line)
            if text_match and current_author:
                current_texts.append(text_match.group(1))
                i += 1
                continue
            
            i += 1
        
        # Save last message
        if current_author and current_texts:
            text = '\n'.join(current_texts)
            if len(text) > 50:
                messages.append({
                    'author': current_author,
                    'date': current_date,
                    'text': text,
                    'length': len(text)
                })
        
        return messages
    
    def is_experience_message(self, text: str) -> bool:
        """
        Check if a message is likely a visa interview experience.
        
        Args:
            text: Message text content
            
        Returns:
            True if message appears to be an interview experience
        """
        text_lower = text.lower()
        
        # Experience indicators
        experience_keywords = [
            'consulate', 'counter', 'interview', 'visa status',
            'i20', 'university name', 'vo ', 'visa officer',
            'approved', 'rejected', '212', '221g', '214b'
        ]
        
        return any(keyword in text_lower for keyword in experience_keywords)
    
    def categorize_message(self, text: str) -> Dict[str, Any]:
        """
        Categorize a message by status, location, and reason.
        
        Args:
            text: Message text content
            
        Returns:
            Dictionary with categorization results
        """
        text_lower = text.lower()
        
        categories = {
            'is_experience': self.is_experience_message(text),
            'status': None,
            'location': None,
            'rejection_reason': None
        }
        
        # Determine status
        if any(word in text_lower for word in ['approved', 'granted', 'accepted', 'visa approved']):
            categories['status'] = 'approved'
        elif any(word in text_lower for word in ['rejected', 'refused', 'denied', '214b']):
            categories['status'] = 'rejected'
        elif '221g' in text_lower:
            categories['status'] = 'admin_processing'
        
        # Determine location
        for loc in ['mumbai', 'chennai', 'delhi', 'hyderabad', 'kolkata']:
            if loc in text_lower:
                categories['location'] = loc
                break
        
        # Determine rejection reason
        rejection_reasons = [
            ('214b', '214b - Immigration intent'),
            ('221g', '221g - Administrative processing'),
            ('212f', '212f - Presidential proclamation'),
            ('financial', 'Financial documentation'),
            ('funding', 'Funding issues'),
        ]
        
        for pattern, reason in rejection_reasons:
            if pattern in text_lower:
                categories['rejection_reason'] = reason
                break
        
        return categories
    
    def deduplicate_messages(self, messages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Remove duplicate messages using text fingerprinting.
        
        Uses first 150 characters (lowercased) as unique identifier.
        
        Args:
            messages: List of message dictionaries
            
        Returns:
            List of unique messages
        """
        unique = []
        for msg in messages:
            # Create fingerprint from first 150 chars
            fingerprint = msg['text'][:150].lower().strip()
            
            if fingerprint and fingerprint not in self.seen_texts:
                self.seen_texts.add(fingerprint)
                unique.append(msg)
        
        return unique
    
    def scrape_with_scrolling(self, scroll_cycles: int = 5) -> List[Dict[str, Any]]:
        """
        Perform full scrape with multiple scroll cycles.
        
        Args:
            scroll_cycles: Number of times to scroll and extract
            
        Returns:
            List of all unique extracted messages
        """
        print(f"🔍 Starting scrape with {scroll_cycles} scroll cycles...")
        
        for cycle in range(scroll_cycles):
            print(f"\n📜 Scroll cycle {cycle + 1}/{scroll_cycles}")
            
            # Get current page state
            snapshot = self.get_page_snapshot()
            
            # Extract messages from current view
            messages = self.parse_messages_from_snapshot(snapshot)
            print(f"   Found {len(messages)} messages in current view")
            
            # Add to collection
            self.all_messages.extend(messages)
            
            # Scroll for more content (except last cycle)
            if cycle < scroll_cycles - 1:
                print("   Scrolling up for more...")
                self.scroll_to_load_more(scroll_count=3)
        
        # Remove duplicates
        unique_messages = self.deduplicate_messages(self.all_messages)
        print(f"\n✅ Total unique messages: {len(unique_messages)}")
        
        return unique_messages
    
    def save_results(self, messages: List[Dict[str, Any]], filename: Optional[str] = None) -> Tuple[Path, Dict]:
        """
        Save scraped messages to JSON file with categorization.
        
        Args:
            messages: List of message dictionaries
            filename: Optional custom filename
            
        Returns:
            Tuple of (output_path, data_dict)
        """
        import json
        
        if filename is None:
            filename = f"visa_experiences_full_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        # Categorize all messages
        for msg in messages:
            msg['categories'] = self.categorize_message(msg['text'])
        
        # Filter to experience-only messages
        experiences = [m for m in messages if m['categories']['is_experience']]
        
        # Build output structure
        data = {
            'scraped_at': datetime.now().isoformat(),
            'total_messages': len(messages),
            'visa_experiences': len(experiences),
            'messages': messages,
            'experiences_only': experiences
        }
        
        # Write to file
        output_path = self.output_dir / filename
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        return output_path, data
    
    def print_statistics(self, data: Dict[str, Any]) -> None:
        """
        Print formatted statistics from scraped data.
        
        Args:
            data: Data dictionary from scrape operation
        """
        experiences = data.get('experiences_only', [])
        
        # Count by status
        approved = sum(1 for m in experiences if m['categories']['status'] == 'approved')
        rejected = sum(1 for m in experiences if m['categories']['status'] == 'rejected')
        
        # Count by location
        locations = {}
        for m in experiences:
            loc = m['categories'].get('location')
            if loc:
                locations[loc] = locations.get(loc, 0) + 1
        
        # Print stats
        print("\n" + "=" * 50)
        print("📊 SCRAPING STATISTICS")
        print("=" * 50)
        print(f"Total Messages: {data['total_messages']}")
        print(f"Visa Experiences: {len(experiences)}")
        print(f"  ✓ Approved: {approved}")
        print(f"  ✗ Rejected: {rejected}")
        
        if locations:
            print("\n📍 Locations:")
            for loc, count in sorted(locations.items(), key=lambda x: -x[1]):
                print(f"  • {loc.title()}: {count}")
        
        print("=" * 50)


def main():
    """
    Main entry point for standalone execution.
    """
    scraper = FullTelegramScraper()
    
    # Perform scrape
    messages = scraper.scrape_with_scrolling(scroll_cycles=3)
    
    # Save results
    output_path, data = scraper.save_results(messages)
    
    print(f"\n💾 Saved to: {output_path}")
    scraper.print_statistics(data)
    
    print("\n✨ Done! Ready for website generation.")


if __name__ == "__main__":
    main()
