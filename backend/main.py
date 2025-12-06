from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from typing import List, Dict, Any
from fastapi import HTTPException, Body
from data_utils import load_bulletins, save_bulletins
from schemas import BulletinExtraction
import json
import os

# In-memory storage for simplicity (since it's a local single-user app)
# We load once on startup.
bulletins_cache: List[BulletinExtraction] = []

@app.on_event("startup")
def startup_event():
    global bulletins_cache
    bulletins_cache = load_bulletins()
    print(f"Loaded {len(bulletins_cache)} bulletins.")

@app.get("/api/bulletins", response_model=List[Dict[str, Any]])
def get_bulletins():
    """Returns a list of bulletins with minimal info for the sidebar."""
    return [
        {
            "index": i,
            "topic": b.bulletin_topic,
            "summary": b.bulletin_summary,
            "confidence": b.confidence
        }
        for i, b in enumerate(bulletins_cache)
    ]

@app.get("/api/bulletins/{index}", response_model=BulletinExtraction)
def get_bulletin(index: int):
    if index < 0 or index >= len(bulletins_cache):
        raise HTTPException(status_code=404, detail="Bulletin not found")
    return bulletins_cache[index]

@app.post("/api/bulletins/{index}")
def update_bulletin(index: int, bulletin: BulletinExtraction):
    if index < 0 or index >= len(bulletins_cache):
        raise HTTPException(status_code=404, detail="Bulletin not found")
    bulletins_cache[index] = bulletin
    return {"message": "Bulletin updated in memory"}

@app.post("/api/save")
def save_all():
    """Persist all changes to disk."""
    # Convert Pydantic models to dicts with JSON-safe serialization
    data = [b.model_dump(mode='json') for b in bulletins_cache]
    save_bulletins(data)
    return {"message": "All bulletins saved to disk"}

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a JSONL file to replace current bulletins."""
    global bulletins_cache
    
    if not file.filename.endswith('.jsonl'):
        raise HTTPException(status_code=400, detail="File must be a .jsonl file")
    
    try:
        content = await file.read()
        content_str = content.decode('utf-8')
        
        new_bulletins = []
        errors = []
        
        for line_num, line in enumerate(content_str.strip().split('\n'), 1):
            if not line.strip():
                continue
            
            try:
                data = json.loads(line)
                
                # Handle nested structure where data is inside 'raw_output'
                if 'raw_output' in data and data['raw_output'] is not None:
                    raw_output = data['raw_output']
                    # Merge raw_output into data, preserving top-level fields
                    for key, value in raw_output.items():
                        if key not in data or data.get(key) is None:
                            data[key] = value
                
                # Map 'text' to 'ocr_text' if ocr_text is missing
                if 'ocr_text' not in data or data.get('ocr_text') is None:
                    data['ocr_text'] = data.get('text', '')
                
                # Add default values for required fields if missing
                if 'transcript' not in data or data.get('transcript') is None:
                    data['transcript'] = data.get('text', data.get('content', ''))
                if 'bulletin_topic' not in data or data.get('bulletin_topic') is None:
                    data['bulletin_topic'] = data.get('topic', data.get('title', f'Bulletin {line_num}'))
                if 'bulletin_summary' not in data or data.get('bulletin_summary') is None:
                    data['bulletin_summary'] = data.get('summary', data.get('description', ''))
                
                # Ensure entity lists exist
                for field in ['people', 'organizations', 'locations', 'publications', 'events', 'artifacts', 'relations']:
                    if field not in data or data.get(field) is None:
                        data[field] = []
                
                # Add entity_type to each entity if missing
                entity_type_map = {
                    'people': 'person',
                    'organizations': 'organization', 
                    'locations': 'location',
                    'publications': 'publication',
                    'events': 'event',
                    'artifacts': 'artifact'
                }
                
                for field, entity_type in entity_type_map.items():
                    if field in data and isinstance(data[field], list):
                        for entity in data[field]:
                            if isinstance(entity, dict) and 'entity_type' not in entity:
                                entity['entity_type'] = entity_type
                
                # Try to create bulletin with extra="allow" to ignore unknown fields
                bulletin = BulletinExtraction.model_validate(data)
                new_bulletins.append(bulletin)
                
            except Exception as e:
                errors.append(f"Line {line_num}: {str(e)}")
                continue
        
        if len(new_bulletins) == 0:
            error_msg = "No valid bulletins found in file."
            if errors:
                error_msg += f" Errors: {'; '.join(errors[:3])}"  # Show first 3 errors
            raise HTTPException(status_code=400, detail=error_msg)
        
        # Replace the cache
        bulletins_cache = new_bulletins
        
        # Also save to disk
        data_dir = os.path.join(os.path.dirname(__file__), 'data')
        os.makedirs(data_dir, exist_ok=True)
        file_path = os.path.join(data_dir, 'bulletins.jsonl')
        
        with open(file_path, 'w', encoding='utf-8') as f:
            for b in bulletins_cache:
                f.write(json.dumps(b.model_dump(mode='json'), ensure_ascii=False) + '\n')
        
        result = {"message": "File uploaded successfully", "count": len(bulletins_cache)}
        if errors:
            result["warnings"] = f"{len(errors)} lines had errors and were skipped"
        return result
    
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON in file: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Upload error: {str(e)}")  # Log to console for debugging
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")



