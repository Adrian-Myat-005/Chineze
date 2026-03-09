import re
import json
import os

def parse_file(filename):
    if not os.path.exists(filename):
        return []
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Improved regex: find character block, then pinyin, english, and burmese within it.
    # Pattern looks for **char** then non-greedy everything until the next ** or end.
    pattern = r'\*\*(.*?)\*\*(.*?)(?=\*\*|$)'
    entries = re.findall(pattern, content, re.DOTALL)
    
    words = []
    for entry in entries:
        character = entry[0].strip()
        body = entry[1]
        
        pinyin_match = re.search(r'pinyin:\s*(.*)', body)
        english_match = re.search(r'english:\s*(.*)', body)
        burmese_match = re.search(r'burmese:\s*(.*)', body)
        
        if pinyin_match and english_match and burmese_match:
            words.append({
                'character': character,
                'pinyin': pinyin_match.group(1).strip(),
                'english': english_match.group(1).strip(),
                'burmese': burmese_match.group(1).strip()
            })
    return words

data = {}
for i in range(1, 6):
    data[f'HSK{i}'] = parse_file(f'data{i}')

with open('data.js', 'w', encoding='utf-8') as f:
    f.write('const hskData = ')
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write(';')
