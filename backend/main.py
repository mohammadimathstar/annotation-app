from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from typing import List, Dict, Any, Optional
from fastapi import HTTPException, Body
from data_utils import load_bulletins, save_bulletins
from schemas import BulletinExtraction
import json
import os

# In-memory storage for simplicity (since it's a local single-user app)
# We load once on startup.
bulletins_cache: List[BulletinExtraction] = []

# Comparison mode caches
llm_a_cache: List[BulletinExtraction] = []
llm_b_cache: List[BulletinExtraction] = []
llm_a_name: str = "LLM A"
llm_b_name: str = "LLM B"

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


# ============ COMPARISON MODE ENDPOINTS ============

def parse_jsonl_content(content_str: str) -> List[BulletinExtraction]:
    """Parse JSONL content and return list of BulletinExtraction objects."""
    new_bulletins = []
    
    for line_num, line in enumerate(content_str.strip().split('\n'), 1):
        if not line.strip():
            continue
        
        try:
            data = json.loads(line)
            
            # Handle nested structure where data is inside 'raw_output'
            if 'raw_output' in data and data['raw_output'] is not None:
                raw_output = data['raw_output']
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
            
            # Normalize relation types (fix common typos)
            if 'relations' in data and isinstance(data['relations'], list):
                for relation in data['relations']:
                    if isinstance(relation, dict) and 'relation_type' in relation:
                        rt = relation['relation_type']
                        if rt == 'occured_at':
                            relation['relation_type'] = 'occurred_at'

            # Normalize dates (handle year-only or year-month strings)
            import re
            date_fields_map = {
                'events': ['start_date', 'end_date'],
                'artifacts': ['creation_date'],
                'publications': ['date_time']
            }
            
            for entity_list_key, date_keys in date_fields_map.items():
                if entity_list_key in data and isinstance(data[entity_list_key], list):
                    for entity in data[entity_list_key]:
                        if not isinstance(entity, dict):
                            continue
                        for date_key in date_keys:
                            if date_key in entity and isinstance(entity[date_key], str):
                                val = entity[date_key].strip()
                                # Match YYYY
                                if re.match(r'^\d{4}$', val):
                                    entity[date_key] = f"{val}-01-01"
                                # Match YYYY-MM
                                elif re.match(r'^\d{4}-\d{2}$', val):
                                    entity[date_key] = f"{val}-01"

            bulletin = BulletinExtraction.model_validate(data)
            new_bulletins.append(bulletin)
            
        except Exception as e:
            # Skip invalid lines, continue parsing
            continue
    
    return new_bulletins


@app.post("/api/compare/upload")
async def upload_comparison_files(
    file_a: UploadFile = File(...),
    file_b: UploadFile = File(...)
):
    """Upload two JSONL files for comparison (one per LLM)."""
    global llm_a_cache, llm_b_cache, llm_a_name, llm_b_name
    
    # Validate file types
    if not file_a.filename.endswith('.jsonl'):
        raise HTTPException(status_code=400, detail="File A must be a .jsonl file")
    if not file_b.filename.endswith('.jsonl'):
        raise HTTPException(status_code=400, detail="File B must be a .jsonl file")
    
    try:
        # Read and parse file A
        content_a = await file_a.read()
        content_a_str = content_a.decode('utf-8')
        bulletins_a = parse_jsonl_content(content_a_str)
        
        if len(bulletins_a) == 0:
            raise HTTPException(status_code=400, detail="No valid bulletins found in File A")
        
        # Read and parse file B
        content_b = await file_b.read()
        content_b_str = content_b.decode('utf-8')
        bulletins_b = parse_jsonl_content(content_b_str)
        
        if len(bulletins_b) == 0:
            raise HTTPException(status_code=400, detail="No valid bulletins found in File B")
        
        # Store in caches
        llm_a_cache = bulletins_a
        llm_b_cache = bulletins_b
        llm_a_name = file_a.filename.replace('.jsonl', '')
        llm_b_name = file_b.filename.replace('.jsonl', '')
        
        return {
            "message": "Comparison files uploaded successfully",
            "llm_a": {"name": llm_a_name, "count": len(llm_a_cache)},
            "llm_b": {"name": llm_b_name, "count": len(llm_b_cache)}
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Comparison upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing files: {str(e)}")


@app.get("/api/compare/info")
def get_comparison_info():
    """Get information about the currently loaded comparison files."""
    return {
        "llm_a": {"name": llm_a_name, "count": len(llm_a_cache)},
        "llm_b": {"name": llm_b_name, "count": len(llm_b_cache)}
    }


@app.get("/api/compare/bulletins/{llm}", response_model=List[Dict[str, Any]])
def get_comparison_bulletins(llm: str):
    """Get list of bulletins for LLM A or B."""
    if llm.lower() == 'a':
        cache = llm_a_cache
    elif llm.lower() == 'b':
        cache = llm_b_cache
    else:
        raise HTTPException(status_code=400, detail="Invalid LLM identifier. Use 'a' or 'b'.")
    
    return [
        {
            "index": i,
            "topic": b.bulletin_topic,
            "summary": b.bulletin_summary,
            "confidence": b.confidence
        }
        for i, b in enumerate(cache)
    ]


@app.get("/api/compare/bulletins/{llm}/{index}", response_model=BulletinExtraction)
def get_comparison_bulletin(llm: str, index: int):
    """Get a specific bulletin from LLM A or B."""
    if llm.lower() == 'a':
        cache = llm_a_cache
    elif llm.lower() == 'b':
        cache = llm_b_cache
    else:
        raise HTTPException(status_code=400, detail="Invalid LLM identifier. Use 'a' or 'b'.")
    
    if index < 0 or index >= len(cache):
        raise HTTPException(status_code=404, detail="Bulletin not found")
    
    return cache[index]


# ============ TRANSCRIPT CHECK TOOL ENDPOINTS ============

# Global state for transcript check tool
transcript_check_state = {
    "scan_filename": None,
    "folder_a": None,
    "folder_b": None
}

@app.post("/api/transcript-check/upload-scan")
async def upload_scan(file: UploadFile = File(...)):
    """Upload a scan image for the transcript check tool."""
    try:
        # Create scans directory if it doesn't exist
        scans_dir = os.path.join(os.path.dirname(__file__), 'data', 'scans')
        os.makedirs(scans_dir, exist_ok=True)
        
        file_path = os.path.join(scans_dir, file.filename)
        
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
            
        transcript_check_state["scan_filename"] = file.filename
        
        return {"message": "Scan uploaded successfully", "filename": file.filename}
    except Exception as e:
        print(f"Scan upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error uploading scan: {str(e)}")

@app.post("/api/transcript-check/set-folders")
def set_transcript_folders(
    folder_a: str = Body(..., embed=True),
    folder_b: Optional[str] = Body(None, embed=True)
):
    """Set the folders where transcripts are located."""
    if not os.path.exists(folder_a):
        raise HTTPException(status_code=400, detail=f"Folder A does not exist: {folder_a}")
    
    if folder_b and not os.path.exists(folder_b):
        raise HTTPException(status_code=400, detail=f"Folder B does not exist: {folder_b}")
        
    transcript_check_state["folder_a"] = folder_a
    transcript_check_state["folder_b"] = folder_b
    
    return {"message": "Folders set successfully", "folder_a": folder_a, "folder_b": folder_b}

@app.get("/api/transcript-check/transcripts")
def get_transcripts():
    """Get transcripts corresponding to the uploaded scan."""
    scan_filename = transcript_check_state["scan_filename"]
    if not scan_filename:
        raise HTTPException(status_code=400, detail="No scan uploaded yet")
        
    # Assume transcript filename matches scan filename (minus extension)
    base_name = os.path.splitext(scan_filename)[0]
    
    result = {"scan_filename": scan_filename, "transcripts": {}}
    
    # Helper to read file content
    def read_transcript(folder, base_name):
        # Try common extensions
        for ext in ['.json', '.txt', '.md']:
            path = os.path.join(folder, base_name + ext)
            if os.path.exists(path):
                try:
                    with open(path, 'r', encoding='utf-8') as f:
                        return {"content": f.read(), "path": path, "type": ext}
                except Exception as e:
                    return {"error": str(e)}
        return None

    if transcript_check_state["folder_a"]:
        result["transcripts"]["a"] = read_transcript(transcript_check_state["folder_a"], base_name)
        
    if transcript_check_state["folder_b"]:
        result["transcripts"]["b"] = read_transcript(transcript_check_state["folder_b"], base_name)
        
    # Also check for existing ground truth
    ground_truth_dir = os.path.join(os.path.dirname(__file__), 'data', 'ground_truth')
    ground_truth_path = os.path.join(ground_truth_dir, base_name + ".txt")
    if os.path.exists(ground_truth_path):
        with open(ground_truth_path, 'r', encoding='utf-8') as f:
            result["ground_truth"] = f.read()
    else:
        result["ground_truth"] = ""
        
    return result

@app.post("/api/transcript-check/save-ground-truth")
def save_ground_truth(
    text: str = Body(..., embed=True),
    custom_path: Optional[str] = Body(None, embed=True)
):
    """Save the ground truth text."""
    print(f"Saving ground truth. Text len: {len(text)}, Custom path: {custom_path}")
    scan_filename = transcript_check_state["scan_filename"]
    if not scan_filename:
        raise HTTPException(status_code=400, detail="No scan uploaded yet")
        
    base_name = os.path.splitext(scan_filename)[0]
    
    if custom_path and custom_path.strip():
        ground_truth_dir = custom_path.strip()
    else:
        ground_truth_dir = os.path.join(os.path.dirname(__file__), 'data', 'ground_truth')
        
    os.makedirs(ground_truth_dir, exist_ok=True)
    
    file_path = os.path.join(ground_truth_dir, base_name + ".txt")
    
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(text)
        return {"message": "Ground truth saved successfully", "path": file_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving ground truth: {str(e)}")

from fastapi.staticfiles import StaticFiles
# Mount the scans directory to serve images
# We need to make sure the directory exists first
scans_dir = os.path.join(os.path.dirname(__file__), 'data', 'scans')
os.makedirs(scans_dir, exist_ok=True)
app.mount("/api/scans", StaticFiles(directory=scans_dir), name="scans")
