import { create } from 'zustand';
import type { BulletinSummary, BulletinExtraction, Entity, Relation } from './types';

interface LlmInfo {
    name: string;
    count: number;
}

interface AppState {
    bulletins: BulletinSummary[];
    currentIndex: number;
    currentBulletin: BulletinExtraction | null;
    isLoading: boolean;
    error: string | null;

    // Undo/Redo
    history: BulletinExtraction[];
    future: BulletinExtraction[];
    undo: () => void;
    redo: () => void;

    // Theme
    theme: 'dark' | 'light';
    toggleTheme: () => void;

    // Comparison Mode
    isComparisonMode: boolean;
    llmAInfo: LlmInfo | null;
    llmBInfo: LlmInfo | null;
    llmABulletins: BulletinSummary[];
    llmBBulletins: BulletinSummary[];
    currentLlmABulletin: BulletinExtraction | null;
    currentLlmBBulletin: BulletinExtraction | null;
    comparisonIndex: number;

    // Debugging
    logs: string[];
    addLog: (msg: string) => void;

    // Actions
    fetchBulletins: () => Promise<void>;
    selectBulletin: (index: number) => Promise<void>;
    updateBulletin: (bulletin: BulletinExtraction) => void;
    addEntity: (entity: Entity) => void;
    updateEntity: (entity: Entity) => void;
    deleteEntity: (entityId: string, entityType: string) => void;
    addRelation: (relation: Relation) => void;
    updateRelation: (relation: Relation, index: number) => void;
    deleteRelation: (index: number) => void;
    saveBulletins: () => Promise<void>;

    // Comparison Actions
    setComparisonMode: (enabled: boolean) => void;
    uploadComparisonFiles: (fileA: File, fileB: File) => Promise<void>;
    selectComparisonBulletin: (index: number) => Promise<void>;
    fetchComparisonInfo: () => Promise<void>;

    // Transcript Check Mode
    isTranscriptCheckMode: boolean;
    transcriptCheckState: {
        scanFilename: string | null;
        folderA: string;
        folderB: string;
        transcriptA: any | null;
        transcriptB: any | null;
        groundTruth: string;
        groundTruthPath: string;
        isLoading: boolean;
    };
    setTranscriptCheckMode: (enabled: boolean) => void;
    uploadScan: (file: File) => Promise<void>;
    setTranscriptFolders: (folderA: string, folderB: string) => Promise<void>;
    fetchTranscripts: () => Promise<void>;
    saveGroundTruth: (text: string) => Promise<void>;
    updateGroundTruthLocal: (text: string) => void;
    setGroundTruthPath: (path: string) => void;
}


export const useStore = create<AppState>((set, get) => ({
    bulletins: [],
    currentIndex: -1,
    currentBulletin: null,
    isLoading: false,
    error: null,

    history: [],
    future: [],
    theme: 'dark',

    // Comparison mode initial state
    isComparisonMode: false,
    llmAInfo: null,
    llmBInfo: null,
    llmABulletins: [],
    llmBBulletins: [],
    currentLlmABulletin: null,
    currentLlmBBulletin: null,
    comparisonIndex: -1,

    logs: [],
    addLog: (msg) => set((state) => ({ logs: [...state.logs, msg] })),


    undo: () => {
        const { history, future, currentBulletin } = get();
        if (history.length === 0 || !currentBulletin) return;

        const previous = history[history.length - 1];
        const newHistory = history.slice(0, -1);

        set({
            currentBulletin: previous,
            history: newHistory,
            future: [currentBulletin, ...future]
        });

        // Sync with backend (debounced or immediate)
        // We reuse the update logic but without pushing to history
        const { currentIndex } = get();
        if (currentIndex >= 0) {
            fetch(`http://localhost:8000/api/bulletins/${currentIndex}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(previous),
            }).catch(console.error);
        }
    },

    redo: () => {
        const { history, future, currentBulletin } = get();
        if (future.length === 0 || !currentBulletin) return;

        const next = future[0];
        const newFuture = future.slice(1);

        set({
            currentBulletin: next,
            history: [...history, currentBulletin],
            future: newFuture
        });

        const { currentIndex } = get();
        if (currentIndex >= 0) {
            fetch(`http://localhost:8000/api/bulletins/${currentIndex}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(next),
            }).catch(console.error);
        }
    },

    toggleTheme: () => {
        set(state => ({ theme: state.theme === 'dark' ? 'light' : 'dark' }));
    },

    fetchBulletins: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await fetch('http://localhost:8000/api/bulletins');
            if (!response.ok) throw new Error('Failed to fetch bulletins');
            const data = await response.json();
            set({ bulletins: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    selectBulletin: async (index: number) => {
        set({ isLoading: true, error: null, currentIndex: index, history: [], future: [] });
        try {
            const response = await fetch(`http://localhost:8000/api/bulletins/${index}`);
            if (!response.ok) throw new Error('Failed to fetch bulletin details');
            const data = await response.json();

            // Normalize publications: ensure they have a 'name' property (copy from 'title')
            if (data.publications) {
                data.publications = data.publications.map((p: any) => ({
                    ...p,
                    name: p.name || p.title || "Untitled Publication"
                }));
            }

            set({ currentBulletin: data, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    updateBulletin: (bulletin: BulletinExtraction) => {
        // This is the internal update, we don't push to history here because 
        // this might be called by undo/redo itself or other internal mechanisms.
        // However, for user actions, we should push to history BEFORE calling this
        // or have a separate method for user actions.
        // To simplify, let's assume the specific actions (addEntity etc) handle history.

        set({ currentBulletin: bulletin });

        const { currentIndex } = get();
        if (currentIndex >= 0) {
            fetch(`http://localhost:8000/api/bulletins/${currentIndex}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bulletin),
            }).catch(console.error);
        }
    },

    addEntity: (entity: Entity) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        // Push to history
        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        const listName = getEntityListName(entity.entity_type);

        if (listName) {
            // @ts-ignore
            newBulletin[listName] = [...(newBulletin[listName] || []), entity];
            updateBulletin(newBulletin);
        }
    },

    updateEntity: (entity: Entity) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        const listName = getEntityListName(entity.entity_type);

        if (listName) {
            // @ts-ignore
            newBulletin[listName] = newBulletin[listName].map(e => e.id === entity.id ? entity : e);
            updateBulletin(newBulletin);
        }
    },

    deleteEntity: (entityId: string, entityType: string) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        const listName = getEntityListName(entityType);

        if (listName) {
            // @ts-ignore
            newBulletin[listName] = newBulletin[listName].filter(e => e.id !== entityId);

            // Also remove relations involving this entity
            newBulletin.relations = newBulletin.relations.filter(
                r => r.source_id !== entityId && r.target_id !== entityId
            );

            updateBulletin(newBulletin);
        }
    },

    addRelation: (relation: Relation) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        newBulletin.relations = [...newBulletin.relations, relation];
        updateBulletin(newBulletin);
    },

    updateRelation: (relation: Relation, index: number) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        // Since relations don't have IDs, we might need to use index or match by content
        // For now, let's assume we pass the index or we add IDs to relations in the future.
        // The current schema doesn't strictly enforce IDs on relations.
        // Let's assume we are passing the index for now.
        if (index >= 0 && index < newBulletin.relations.length) {
            newBulletin.relations[index] = relation;
            updateBulletin(newBulletin);
        }
    },

    deleteRelation: (index: number) => {
        const { currentBulletin, updateBulletin, history } = get();
        if (!currentBulletin) return;

        set({ history: [...history, currentBulletin], future: [] });

        const newBulletin = { ...currentBulletin };
        newBulletin.relations = newBulletin.relations.filter((_, i) => i !== index);
        updateBulletin(newBulletin);
    },

    saveBulletins: async () => {
        try {
            await fetch('http://localhost:8000/api/save', { method: 'POST' });
            alert('Saved successfully!');
        } catch (err) {
            alert('Failed to save');
        }
    },

    // Comparison Mode Actions
    setComparisonMode: (enabled: boolean) => {
        set({
            isComparisonMode: enabled,
            isTranscriptCheckMode: false, // Ensure other mode is off
            // Reset comparison data when switching modes
            currentLlmABulletin: null,
            currentLlmBBulletin: null,
            comparisonIndex: -1
        });
    },

    uploadComparisonFiles: async (fileA: File, fileB: File) => {
        set({ isLoading: true, error: null });

        try {
            const formData = new FormData();
            formData.append('file_a', fileA);
            formData.append('file_b', fileB);

            const response = await fetch('http://localhost:8000/api/compare/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || 'Upload failed');
            }

            get().addLog(`Upload success. Result: ${JSON.stringify(result)}`);

            // Fetch bulletin lists for both LLMs
            const [llmARes, llmBRes] = await Promise.all([
                fetch('http://localhost:8000/api/compare/bulletins/a'),
                fetch('http://localhost:8000/api/compare/bulletins/b')
            ]);

            const llmABulletins = await llmARes.json();
            const llmBBulletins = await llmBRes.json();

            // Helper to normalize
            const normalize = (b: BulletinExtraction) => {
                if (b.publications) {
                    b.publications = b.publications.map((p: any) => ({
                        ...p,
                        name: p.name || p.title || "Untitled Publication"
                    }));
                }
                return b;
            };

            get().addLog(`Fetched lists. A: ${llmABulletins.length}, B: ${llmBBulletins.length}`);

            let currentLlmABulletin = null;
            let currentLlmBBulletin = null;
            let comparisonIndex = -1;

            // Auto-select the first bulletin if available
            if (llmABulletins.length > 0 || llmBBulletins.length > 0) {
                get().addLog('Auto-selecting index 0...');
                comparisonIndex = 0;
                const promises: Promise<Response>[] = [];

                if (llmABulletins.length > 0) {
                    promises.push(fetch(`http://localhost:8000/api/compare/bulletins/a/0`));
                } else {
                    promises.push(Promise.resolve(new Response(JSON.stringify(null))));
                }

                if (llmBBulletins.length > 0) {
                    promises.push(fetch(`http://localhost:8000/api/compare/bulletins/b/0`));
                } else {
                    promises.push(Promise.resolve(new Response(JSON.stringify(null))));
                }

                const [resA, resB] = await Promise.all(promises);
                currentLlmABulletin = resA.ok ? normalize(await resA.json()) : null;
                currentLlmBBulletin = resB.ok ? normalize(await resB.json()) : null;

                get().addLog(`Fetched index 0. Has A: ${!!currentLlmABulletin}, Has B: ${!!currentLlmBBulletin}`);
            }

            get().addLog(`Setting state. Index: ${comparisonIndex}`);

            set({
                llmAInfo: result.llm_a,
                llmBInfo: result.llm_b,
                llmABulletins,
                llmBBulletins,
                isLoading: false,
                comparisonIndex,
                currentLlmABulletin,
                currentLlmBBulletin
            });

        } catch (err: any) {
            set({ error: err.message, isLoading: false });
            throw err;
        }
    },

    selectComparisonBulletin: async (index: number) => {
        const { llmABulletins, llmBBulletins } = get();

        // Check bounds for both LLMs
        if (index < 0) return;
        if (index >= llmABulletins.length && index >= llmBBulletins.length) return;

        set({ isLoading: true, error: null, comparisonIndex: index });

        try {
            const promises: Promise<Response>[] = [];

            if (index < llmABulletins.length) {
                promises.push(fetch(`http://localhost:8000/api/compare/bulletins/a/${index}`));
            } else {
                promises.push(Promise.resolve(new Response(JSON.stringify(null))));
            }

            if (index < llmBBulletins.length) {
                promises.push(fetch(`http://localhost:8000/api/compare/bulletins/b/${index}`));
            } else {
                promises.push(Promise.resolve(new Response(JSON.stringify(null))));
            }

            const [resA, resB] = await Promise.all(promises);

            const bulletinA = resA.ok ? await resA.json() : null;
            const bulletinB = resB.ok ? await resB.json() : null;

            // Normalize
            if (bulletinA && bulletinA.publications) {
                bulletinA.publications = bulletinA.publications.map((p: any) => ({
                    ...p,
                    name: p.name || p.title || "Untitled Publication"
                }));
            }
            if (bulletinB && bulletinB.publications) {
                bulletinB.publications = bulletinB.publications.map((p: any) => ({
                    ...p,
                    name: p.name || p.title || "Untitled Publication"
                }));
            }

            set({
                currentLlmABulletin: bulletinA,
                currentLlmBBulletin: bulletinB,
                isLoading: false
            });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchComparisonInfo: async () => {
        try {
            const response = await fetch('http://localhost:8000/api/compare/info');
            const info = await response.json();

            set({
                llmAInfo: info.llm_a,
                llmBInfo: info.llm_b
            });
        } catch (err) {
            console.error('Failed to fetch comparison info:', err);
        }
    },

    // Transcript Check Mode
    isTranscriptCheckMode: false,
    transcriptCheckState: {
        scanFilename: null,
        folderA: '',
        folderB: '',
        transcriptA: null,
        transcriptB: null,
        groundTruth: '',
        groundTruthPath: '',
        isLoading: false
    },

    setTranscriptCheckMode: (enabled: boolean) => {
        set({
            isTranscriptCheckMode: enabled,
            isComparisonMode: false // Ensure other mode is off
        });
    },

    uploadScan: async (file: File) => {
        set(state => ({
            transcriptCheckState: { ...state.transcriptCheckState, isLoading: true }
        }));
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch('http://localhost:8000/api/transcript-check/upload-scan', {
                method: 'POST',
                body: formData
            });
            if (!res.ok) throw new Error('Failed to upload scan');
            const data = await res.json();

            set(state => ({
                transcriptCheckState: {
                    ...state.transcriptCheckState,
                    scanFilename: data.filename,
                    isLoading: false
                }
            }));

            // If folders are already set, try to fetch transcripts
            const { folderA } = get().transcriptCheckState;
            if (folderA) {
                get().fetchTranscripts();
            }
        } catch (err) {
            console.error(err);
            set(state => ({
                transcriptCheckState: { ...state.transcriptCheckState, isLoading: false }
            }));
        }
    },

    setTranscriptFolders: async (folderA: string, folderB: string) => {
        set(state => ({
            transcriptCheckState: { ...state.transcriptCheckState, isLoading: true }
        }));
        try {
            const res = await fetch('http://localhost:8000/api/transcript-check/set-folders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ folder_a: folderA, folder_b: folderB || undefined })
            });
            if (!res.ok) throw new Error('Failed to set folders');

            set(state => ({
                transcriptCheckState: {
                    ...state.transcriptCheckState,
                    folderA,
                    folderB,
                    isLoading: false
                }
            }));

            // If scan is already uploaded, fetch transcripts
            if (get().transcriptCheckState.scanFilename) {
                get().fetchTranscripts();
            }
        } catch (err) {
            console.error(err);
            set(state => ({
                transcriptCheckState: { ...state.transcriptCheckState, isLoading: false }
            }));
        }
    },

    fetchTranscripts: async () => {
        set(state => ({
            transcriptCheckState: { ...state.transcriptCheckState, isLoading: true }
        }));
        try {
            const res = await fetch('http://localhost:8000/api/transcript-check/transcripts');
            if (!res.ok) throw new Error('Failed to fetch transcripts');
            const data = await res.json();

            set(state => ({
                transcriptCheckState: {
                    ...state.transcriptCheckState,
                    transcriptA: data.transcripts.a,
                    transcriptB: data.transcripts.b,
                    groundTruth: data.ground_truth,
                    isLoading: false
                }
            }));
        } catch (err) {
            console.error(err);
            set(state => ({
                transcriptCheckState: { ...state.transcriptCheckState, isLoading: false }
            }));
        }
    },

    saveGroundTruth: async (text: string) => {
        try {
            const { groundTruthPath } = get().transcriptCheckState;
            const res = await fetch('http://localhost:8000/api/transcript-check/save-ground-truth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text,
                    custom_path: groundTruthPath || undefined
                })
            });
            if (!res.ok) throw new Error('Failed to save ground truth');

            set(state => ({
                transcriptCheckState: {
                    ...state.transcriptCheckState,
                    groundTruth: text
                }
            }));
            alert('Ground truth saved!');
        } catch (err: any) {
            console.error(err);
            alert(`Failed to save ground truth: ${err.message}`);
        }
    },

    updateGroundTruthLocal: (text: string) => {
        set(state => ({
            transcriptCheckState: {
                ...state.transcriptCheckState,
                groundTruth: text
            }
        }));
    },

    setGroundTruthPath: (path: string) => {
        set(state => ({
            transcriptCheckState: {
                ...state.transcriptCheckState,
                groundTruthPath: path
            }
        }));
    }
}));

function getEntityListName(type: string): string | null {
    switch (type) {
        case 'person': return 'people';
        case 'organization': return 'organizations';
        case 'location': return 'locations';
        case 'publication': return 'publications';
        case 'event': return 'events';
        case 'artifact': return 'artifacts';
        default: return null;
    }
}
