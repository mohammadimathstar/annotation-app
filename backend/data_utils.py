import json
import os
from typing import List, Dict, Any
from schemas import BulletinExtraction

DATA_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "topic3_deepseek_chat.jsonl"))

def load_bulletins() -> List[BulletinExtraction]:
    bulletins = []
    if not os.path.exists(DATA_FILE):
        return []
    
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
                # The extraction is inside 'raw_output' (which might be a dict or a string)
                # or 'parsed'
                data = row.get("raw_output") or row.get("parsed")
                
                if isinstance(data, str):
                    try:
                        data = json.loads(data)
                    except:
                        pass
                
                if not data or not isinstance(data, dict):
                    continue
                
                # Inject OCR text from root if available
                if "text" in row:
                    data["ocr_text"] = row["text"]
                    
                bulletins.append(BulletinExtraction(**data))
            except Exception as e:
                print(f"Error loading line: {e}")
                continue
    return bulletins

def save_bulletins(bulletins: List[Dict[str, Any]]):
    # Backup existing file
    if os.path.exists(DATA_FILE):
        os.rename(DATA_FILE, DATA_FILE + ".bak")
        
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        for bulletin in bulletins:
            f.write(json.dumps(bulletin, ensure_ascii=False) + "\n")
