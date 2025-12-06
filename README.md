# Annotation Tool

A local, open-source annotation tool for inspecting, correcting, and enriching LLM-generated structured extractions.

## Features

- **Local-First**: Runs entirely locally with a Python FastAPI backend and React frontend.
- **Visualizations**:
    - **OCR Text**: View original OCR text with entity highlighting.
    - **Transcript**: View clean transcript with entity highlighting.
    - **Diff View**: Compare original and corrected text side-by-side.
    - **Relation Graph**: Interactive graph visualization of entity relations using Cytoscape.js.
- **Entity Management**:
    - Add, Edit, Delete entities (People, Organizations, Locations, etc.).
    - Filter entities by name.
- **Relation Management**:
    - Add, Edit, Delete relations between entities.
    - Define relation types and certainty levels.
- **Validation**:
    - Automatic consistency checks for missing IDs, names, or invalid relations.
- **Export**:
    - Export current bulletin to JSONL.
    - Export entities to CSV.
- **Keyboard Shortcuts**:
    - `Ctrl+S` / `Cmd+S`: Save changes.

## Quick Start

You need **two terminals** running simultaneously:

| Terminal 1 (Backend)                          | Terminal 2 (Frontend)                  |
|-----------------------------------------------|----------------------------------------|
| `cd backend`                                  | `cd frontend`                          |
| `source venv/bin/activate`                    | `npm run dev`                          |
| `uvicorn main:app --reload`                   |                                        |

Then open **http://localhost:5173** in your browser.

---

## Setup (First Time Only)

### Backend

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   ```bash
   # Linux/macOS:
   source venv/bin/activate
   
   # Windows:
   venv\Scripts\activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be available at **http://localhost:8000**

### Frontend

1. Navigate to `frontend/` (in a **new terminal**):
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at **http://localhost:5173**

## Usage

1. Open the frontend URL (usually `http://localhost:5173`).
2. Navigate through bulletins using the Sidebar.
3. Use the **Right Panel** to manage entities and relations.
4. Use the **Validation** tab to check for errors.
5. Click **Save Changes** (or `Ctrl+S`) to persist updates to `backend/data/bulletins.jsonl`.
