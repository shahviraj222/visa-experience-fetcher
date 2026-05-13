#!/usr/bin/env python3
"""
Data Converter: Transform new OCR JSON format to website format
Handles OCR-extracted Telegram data with structured fields
"""

import json
import sys
from pathlib import Path
from datetime import datetime

def convert_experience(record):
    """Convert new format experience to website format"""
    
    # Map status_category to our simplified categories
    status_mapping = {
        'administrative_processing_221g': 'pending',  # 221g is not rejection, it's processing
        'rejected_214b': 'rejected',
        'rejected': 'rejected',
        'approved': 'approved',
        'unknown': 'unknown'
    }
    
    status = record.get('status_category', 'unknown')
    normalized_status = status_mapping.get(status, 'unknown')
    
    # Extract university info
    university = record.get('university', {})
    uni_name = university.get('name') or university.get('name', 'Unknown University')
    course = university.get('course') or university.get('course', 'Unknown Course')
    
    # Get date
    interview_date = record.get('interview_date') or record.get('interview_date', 'Unknown Date')
    
    # Get consulate
    consulate = record.get('consulate') or record.get('consulate', 'Unknown')
    
    # Build summary text
    profile = record.get('profile', {})
    profile_text = []
    
    if profile.get('highest_degree'):
        profile_text.append(f"Degree: {profile['highest_degree']}")
    if profile.get('college'):
        profile_text.append(f"College: {profile['college']}")
    if profile.get('gre'):
        profile_text.append(f"GRE: {profile['gre']}")
    if profile.get('english_test'):
        profile_text.append(f"English: {profile['english_test']}")
    
    profile_summary = ' | '.join(profile_text) if profile_text else 'No profile info'
    
    # Get questions/answers for summary
    qa_list = record.get('questions_answers', [])
    qa_text = []
    for qa in qa_list[:5]:  # First 5 Q&As
        q = qa.get('question', '').strip()
        a = qa.get('answer', '').strip() if qa.get('answer') else ''
        if q:
            qa_text.append(f"Q: {q}")
            if a:
                qa_text.append(f"A: {a}")
    
    # Build experience text
    text_parts = [
        f"Visa Experience at {consulate}",
        f"Date: {interview_date}",
        f"University: {uni_name}",
        f"Course: {course}",
        f"",
        f"Profile: {profile_summary}",
        f"",
        f"Interview Questions & Answers:",
        f"\n".join(qa_text) if qa_text else "No Q&A recorded",
    ]
    
    # Add raw_text if available (for complete context)
    if record.get('raw_text'):
        text_parts.extend([
            f"",
            f"--- Full Experience ---",
            f"{record['raw_text'][:500]}..." if len(record['raw_text']) > 500 else record['raw_text']
        ])
    
    return {
        'id': record.get('id', 'unknown'),
        'date': interview_date,
        'university': uni_name,
        'course': course,
        'consulate': consulate,
        'status': normalized_status,
        'status_display': record.get('status_display', status.replace('_', ' ').title()),
        'final_outcome': record.get('final_outcome', ''),
        'profile': profile_summary,
        'text': '\n'.join(text_parts),
        'raw_text': record.get('raw_text', ''),
        'questions_answers': record.get('questions_answers', []),
        'dialogue_events': record.get('dialogue_events', []),
        'needs_manual_review': record.get('needs_manual_review', False)
    }

def merge_json_files(input_files):
    """Merge multiple JSON files into one"""
    all_records = []
    
    for file_path in input_files:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                records = data.get('records', [])
                print(f"Loaded {len(records)} records from {file_path}")
                all_records.extend(records)
        except Exception as e:
            print(f"Error loading {file_path}: {e}", file=sys.stderr)
    
    print(f"Total records: {len(all_records)}")
    return all_records

def main():
    # Input files
    input_dir = Path('/Users/virajshah/.openclaw/media/inbound')
    input_files = [
        input_dir / '1master---a9813ffd-2fa5-448e-8cf0-07f1780e76cc.json',
        input_dir / '2master---856b9ffd-4cc7-4353-be92-9d1e13c5d2be.json',
        input_dir / '3master---fa7fabb6-1c06-4a79-b1be-b4c5fc5bc2fa.json',
        input_dir / '4master---6e33777f-9af0-4b15-9cea-090badc8529f.json',
    ]
    
    # Output file
    output_file = Path('/Users/virajshah/Desktop/visa-experience-fetcher/src/web/data/visa_data_new.js')
    
    # Merge and convert
    records = merge_json_files(input_files)
    converted = [convert_experience(r) for r in records]
    
    # Calculate stats
    status_counts = {
        'approved': sum(1 for r in converted if r['status'] == 'approved'),
        'rejected': sum(1 for r in converted if r['status'] == 'rejected'),
        'pending': sum(1 for r in converted if r['status'] == 'pending'),
        'unknown': sum(1 for r in converted if r['status'] == 'unknown'),
    }
    
    # Get unique consulates
    consulates = {}
    for r in converted:
        c = r.get('consulate', 'Unknown')
        if c:
            consulates[c.lower()] = consulates.get(c.lower(), 0) + 1
    
    # Generate output
    output = {
        'metadata': {
            'source': 'OCR Extracted Telegram Data',
            'generated_at': datetime.now().isoformat(),
            'total_records': len(converted),
            'status_counts': status_counts,
            'consulate_counts': consulates
        },
        'experiences': converted
    }
    
    # Write JavaScript file
    output_file.parent.mkdir(parents=True, exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write('// Auto-generated from OCR JSON data\n')
        f.write(f'// Generated: {datetime.now().isoformat()}\n\n')
        f.write('const VISA_DATA_NEW = ')
        json.dump(output, f, indent=2, ensure_ascii=False)
        f.write(';\n')
        f.write('\n// Export for module usage\n')
        f.write('if (typeof module !== "undefined" && module.exports) {\n')
        f.write('    module.exports = VISA_DATA_NEW;\n')
        f.write('}\n')
    
    print(f"\n✅ Converted {len(converted)} experiences")
    print(f"Status breakdown: {status_counts}")
    print(f"Consulates: {list(consulates.keys())}")
    print(f"Output: {output_file}")

if __name__ == '__main__':
    main()
