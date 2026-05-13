#!/usr/bin/env python3
"""
Message Categorization Utilities
Provides functions for categorizing visa interview experiences.
"""

from typing import Dict, Any, List, Tuple


# Rejection reason patterns with descriptions
REJECTION_PATTERNS: List[Tuple[str, str]] = [
    ('214b', '214b - Immigration intent'),
    ('221g', '221g - Administrative processing'),
    ('212f', '212f - Presidential proclamation'),
    ('financial', 'Financial documentation insufficient'),
    ('funding', 'Funding/sponsorship unclear'),
    ('bank balance', 'Bank balance insufficient'),
    ('english', 'English communication skills'),
    ('communication', 'Communication concerns'),
    ('academics', 'Academic credentials'),
    ('gre', 'GRE/TOEFL scores'),
    ('sponsor', 'Sponsor credibility'),
    ('university ranking', 'University ranking concerns'),
]


# Keywords indicating visa approval
APPROVAL_KEYWORDS = [
    'approved', 'granted', 'accepted', 'visa issued', 
    'visa approved', 'got approved', 'was approved'
]

# Keywords indicating visa rejection
REJECTION_KEYWORDS = [
    'rejected', 'denied', 'refused', 'got rejected', 
    'was rejected', 'visa denied'
]

# Keywords indicating administrative processing
ADMIN_PROCESSING_KEYWORDS = [
    '221g', 'admin processing', 'administrative processing',
    'green slip', 'blue slip', 'pink slip', 'check', 'clearance'
]

# US consulates in India
CONSULATES = ['mumbai', 'delhi', 'chennai', 'hyderabad', 'kolkata']

# Keywords indicating tips/advice
TIP_KEYWORDS = [
    'tip', 'suggestion', 'advice', 'recommend', 'prepare',
    'my advice', 'suggest', 'helpful', 'remember', 'should',
    'carry', 'bring', 'documents'
]


def categorize_experience(text: str) -> Dict[str, Any]:
    """
    Categorize a visa interview experience message.
    
    Analyzes message text to extract structured information:
    - Application status (approved/rejected/admin_processing)
    - Interview location/consulate
    - Rejection reason (if applicable)
    - Presence of helpful tips
    
    Args:
        text: The full message text
        
    Returns:
        Dictionary containing:
        - status: str or None
        - location: str or None  
        - rejection_reason: str or None
        - has_tips: bool
    """
    text_lower = text.lower()
    
    result = {
        'status': None,
        'location': None,
        'rejection_reason': None,
        'has_tips': False
    }
    
    # Determine status
    if _contains_any(text_lower, APPROVAL_KEYWORDS):
        result['status'] = 'approved'
    elif _contains_any(text_lower, REJECTION_KEYWORDS):
        result['status'] = 'rejected'
    elif _contains_any(text_lower, ADMIN_PROCESSING_KEYWORDS):
        result['status'] = 'admin_processing'
    
    # Determine location
    for consulate in CONSULATES:
        if consulate in text_lower:
            result['location'] = consulate
            break
    
    # Determine rejection reason
    for pattern, reason in REJECTION_PATTERNS:
        if pattern in text_lower:
            result['rejection_reason'] = reason
            break
    
    # Check for tips
    result['has_tips'] = _contains_any(text_lower, TIP_KEYWORDS)
    
    return result


def _contains_any(text: str, keywords: List[str]) -> bool:
    """
    Check if text contains any of the given keywords.
    
    Args:
        text: Lowercase text to search
        keywords: List of keywords to match
        
    Returns:
        True if any keyword is found
    """
    return any(keyword in text for keyword in keywords)


def is_experience_message(text: str) -> bool:
    """
    Check if message appears to be a visa interview experience.
    
    Args:
        text: Message text content
        
    Returns:
        True if message contains experience indicators
    """
    text_lower = text.lower()
    
    # Experience-specific keywords
    indicators = [
        'consulate', 'counter', 'interview', 'visa status',
        'i20', 'university name', 'vo ', 'visa officer',
        'approved', 'rejected', '212', '221g', '214b',
        'slot', 'biometrics', 'ds160'
    ]
    
    return any(indicator in text_lower for indicator in indicators)


def extract_date_from_text(text: str) -> str:
    """
    Attempt to extract interview date from message text.
    
    Args:
        text: Message text content
        
    Returns:
        Extracted date string or empty string
    """
    import re
    
    # Common date patterns
    date_patterns = [
        # "May 10" or "May 10, 2026"
        r'\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,?\s*\d{4})?\b',
        # "10 May" or "10 May 2026"
        r'\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{4})?\b',
        # "05/10/2026" or "05-10-2026"
        r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b'
    ]
    
    for pattern in date_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(0)
    
    return ""


def categorize_batch(messages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Categorize a batch of messages.
    
    Args:
        messages: List of message dictionaries with 'text' field
        
    Returns:
        List of messages with added 'categories' field
    """
    for msg in messages:
        msg['categories'] = categorize_experience(msg.get('text', ''))
    return messages
