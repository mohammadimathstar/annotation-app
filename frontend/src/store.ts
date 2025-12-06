import { create } from 'zustand';
import type { BulletinSummary, BulletinExtraction, Entity, Relation } from './types';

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

    undo: () => {
        const { history, future, currentBulletin, updateBulletin } = get();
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
