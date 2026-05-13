#!/usr/bin/env python3
"""
Message Deduplication Utilities
Provides text fingerprinting and duplicate detection.
"""

from typing import List, Dict, Any, Set
import hashlib


class Deduplicator:
    """
    Remove duplicate messages using various fingerprinting strategies.
    
    Supports multiple deduplication methods:
    - Text prefix matching (first N characters)
    - Full content hashing
    - Normalized text comparison
    
    Attributes:
        seen_fingerprints (Set[str]): Set of seen message fingerprints
        fingerprint_method (str): Method used for fingerprinting
    """
    
    def __init__(self, method: str = 'prefix', prefix_length: int = 150):
        """
        Initialize deduplicator.
        
        Args:
            method: Fingerprinting method ('prefix', 'hash', 'normalized')
            prefix_length: Number of characters to use for prefix method
        """
        self.seen_fingerprints: Set[str] = set()
        self.fingerprint_method = method
        self.prefix_length = prefix_length
    
    def _create_fingerprint(self, text: str) -> str:
        """
        Create a fingerprint for the given text.
        
        Args:
            text: Message text content
            
        Returns:
            Fingerprint string
        """
        if self.fingerprint_method == 'prefix':
            return text[:self.prefix_length].lower().strip()
        
        elif self.fingerprint_method == 'hash':
            # Full content hash
            return hashlib.md5(text.lower().strip().encode()).hexdigest()
        
        elif self.fingerprint_method == 'normalized':
            # Normalize: lowercase, remove extra spaces
            normalized = ' '.join(text.lower().split())
            return normalized[:self.prefix_length]
        
        else:
            # Default to prefix
            return text[:self.prefix_length].lower().strip()
    
    def is_duplicate(self, text: str) -> bool:
        """
        Check if a message is a duplicate of previously seen messages.
        
        Args:
            text: Message text content
            
        Returns:
            True if message is a duplicate
        """
        fingerprint = self._create_fingerprint(text)
        return fingerprint in self.seen_fingerprints
    
    def add(self, text: str) -> bool:
        """
        Add a message to the seen set.
        
        Args:
            text: Message text content
            
        Returns:
            True if message was added (not duplicate), False if duplicate
        """
        fingerprint = self._create_fingerprint(text)
        
        if fingerprint in self.seen_fingerprints:
            return False
        
        self.seen_fingerprints.add(fingerprint)
        return True
    
    def deduplicate(self, messages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Remove duplicates from a list of messages.
        
        Args:
            messages: List of message dictionaries with 'text' field
            
        Returns:
            List of unique messages
        """
        unique = []
        
        for msg in messages:
            text = msg.get('text', '')
            
            if self.add(text):
                unique.append(msg)
        
        return unique
    
    def get_stats(self) -> Dict[str, int]:
        """
        Get deduplication statistics.
        
        Returns:
            Dictionary with stats
        """
        return {
            'unique_count': len(self.seen_fingerprints),
            'method': self.fingerprint_method
        }
    
    def reset(self) -> None:
        """
        Clear all seen fingerprints.
        """
        self.seen_fingerprints.clear()


def quick_deduplicate(messages: List[Dict[str, Any]], 
                      prefix_length: int = 150) -> List[Dict[str, Any]]:
    """
    Quick deduplication using default settings.
    
    Convenience function for simple use cases.
    
    Args:
        messages: List of message dictionaries
        prefix_length: Length of text prefix to use for matching
        
    Returns:
        List of unique messages
    """
    deduper = Deduplicator(method='prefix', prefix_length=prefix_length)
    return deduper.deduplicate(messages)
