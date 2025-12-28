# Annotation Tool

## What is this repository for?

This repository provides a **local, open‑source annotation tool** designed for inspecting, correcting, and enriching LLM‑generated structured extractions. It combines a **FastAPI** backend (Python) with a **React** frontend to give users a powerful UI for:
- Visualising OCR text and transcripts with entity highlighting.
- Comparing original and corrected text side‑by‑side.
- Managing entities and relations interactively.
- Exporting results to JSONL or CSV.

The tool is intended for researchers, developers, and data annotators who need a fast, privacy‑preserving way to curate LLM outputs without relying on external services.

## Features

- **Local‑First**: Runs entirely locally with a Python FastAPI backend and React frontend.
- **Visualisations**:
  - OCR Text with entity highlighting.
  - Transcript view with entity highlighting.
  - Diff view for original vs corrected text.
  - Interactive relation graph (Cytoscape.js).
- **Entity Management**:
  - Add, edit, delete entities (people, organisations, locations, …).
  - Filter entities by name.
- **Relation Management**:
  - Add, edit, delete relations.
  - Define relation types and certainty levels.
- **Validation**: Automatic consistency checks for missing IDs, names, or invalid relations.
- **Export**: Export current bulletin to JSONL and entities to CSV.
- **Keyboard Shortcuts**: `Ctrl+S` / `Cmd+S` to save changes.

## Quick Start

You need **two terminals** running simultaneously:

| Terminal 1 (Backend) | Terminal 2 (Frontend) |
|----------------------|------------------------|
| `cd backend`         | `cd frontend`          |
| `source venv/bin/activate` | `npm run dev` |
| `uvicorn main:app --reload` | |

Then open **http://localhost:5173** in your browser.

---

## Setup (First Time Only)

### Backend

1. Navigate to the backend directory:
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
```
4. Install dependencies:
```bash
pip install -r requirements.txt
```
5. Run the server:
```bash
uvicorn main:app --reload
```
The backend will be available at **http://localhost:8000**.

### Frontend

1. Navigate to the frontend directory (in a new terminal):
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
The frontend will be available at **http://localhost:5173**.

## Usage

1. Open the frontend URL (usually `http://localhost:5173`).
2. Browse bulletins using the Sidebar.
3. Manage entities and relations in the Right Panel.
4. Use the Validation tab to check for errors.
5. Click **Save Changes** (or press `Ctrl+S`) to persist updates to `backend/data/bulletins.jsonl`.

---

## Running the Application

After completing the setup steps above, simply keep the two terminals running:
- **Backend**: `uvicorn main:app --reload`
- **Frontend**: `npm run dev`

Visit the frontend URL, and the annotation tool is ready for use.

---

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests for bug fixes, new features, or documentation improvements.

---

## License

This project is licensed under the MIT License.
