import { useEffect, useState, useMemo } from 'react';
import { Layout } from './components/Layout';
import { MainView } from './components/MainView';
import { RightPanel } from './components/RightPanel';
import { GraphPanel } from './components/GraphPanel';
import { ComparisonView } from './components/ComparisonView';
import { TranscriptCheckView } from './components/TranscriptCheckView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useStore } from './store';
import { Network, FileText } from 'lucide-react';
import { EntityModal } from './components/EntityModal';
import { RelationModal } from './components/RelationModal';
import type { Entity, Relation } from './types';

function App() {
  const {
    currentBulletin, fetchBulletins, bulletins, selectBulletin, currentIndex, isLoading,
    addEntity, updateEntity, addRelation, updateRelation,
    theme, undo, redo, saveBulletins, isComparisonMode, isTranscriptCheckMode
  } = useStore();
  const [activeTab, setActiveTab] = useState<'graph' | 'text'>('graph');
  const [leftPanelWidth] = useState(400);

  // Lifted Modal State
  const [isEntityModalOpen, setIsEntityModalOpen] = useState(false);
  const [entityModalMode, setEntityModalMode] = useState<'create' | 'edit'>('create');
  const [selectedEntity, setSelectedEntity] = useState<Entity | undefined>(undefined);

  const [isRelationModalOpen, setIsRelationModalOpen] = useState(false);
  const [relationModalMode, setRelationModalMode] = useState<'create' | 'edit'>('create');
  const [selectedRelation, setSelectedRelation] = useState<Relation | undefined>(undefined);
  const [selectedRelationIndex, setSelectedRelationIndex] = useState<number>(-1);

  useEffect(() => {
    fetchBulletins();
  }, [fetchBulletins]);

  useEffect(() => {
    if (bulletins.length > 0 && currentIndex < 0) {
      selectBulletin(0);
    }
  }, [bulletins, currentIndex, selectBulletin]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if input/textarea is focused
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) selectBulletin(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        if (currentIndex < bulletins.length - 1) selectBulletin(currentIndex + 1);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveBulletins();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, bulletins.length, selectBulletin, undo, redo, saveBulletins]);

  // Apply Theme
  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const allEntities = useMemo(() => {
    if (!currentBulletin) return [];
    return [
      ...currentBulletin.people,
      ...currentBulletin.organizations,
      ...currentBulletin.locations,
      ...currentBulletin.publications,
      ...currentBulletin.events,
      ...currentBulletin.artifacts
    ];
  }, [currentBulletin]);

  const handleSaveEntity = (entity: Entity) => {
    console.log('Saving entity:', entity, 'Mode:', entityModalMode);
    entityModalMode === 'create' ? addEntity(entity) : updateEntity(entity);
  };

  const handleSaveRelation = (relation: Relation) => {
    console.log('Saving relation:', relation, 'Mode:', relationModalMode);
    relationModalMode === 'create' ? addRelation(relation) : updateRelation(relation, selectedRelationIndex);
  };

  // Handle adding entity - either from inline form (with entity) or modal (without)
  const handleAddEntityFromForm = (entity?: Entity) => {
    if (entity) {
      // Direct add from inline form
      console.log('Adding entity from inline form:', entity);
      addEntity(entity);
    } else {
      // Open modal for creation
      setEntityModalMode('create');
      setSelectedEntity(undefined);
      setIsEntityModalOpen(true);
    }
  };

  // Handle adding entity with initial name (from context menu)
  const openCreateEntityModal = (initialName?: string) => {
    setEntityModalMode('create');
    setSelectedEntity(initialName ? {
      name: initialName,
      text_span: initialName,
      entity_type: 'person',
      id: crypto.randomUUID(),
      description: ''
    } as Entity : undefined);
    setIsEntityModalOpen(true);
  };

  const openEditEntityModal = (entity: Entity) => {
    setEntityModalMode('edit');
    setSelectedEntity(entity);
    setIsEntityModalOpen(true);
  };

  // Handle adding relation - either from inline form (with relation) or modal (without)
  const handleAddRelationFromForm = (relation?: Relation) => {
    if (relation) {
      // Direct add from inline form
      console.log('Adding relation from inline form:', relation);
      addRelation(relation);
    } else {
      // Open modal for creation
      setRelationModalMode('create');
      setSelectedRelation(undefined);
      setIsRelationModalOpen(true);
    }
  };

  const openEditRelationModal = (relation: Relation, index: number) => {
    setRelationModalMode('edit');
    setSelectedRelation(relation);
    setSelectedRelationIndex(index);
    setIsRelationModalOpen(true);
  };

  return (
    <Layout>
      {isTranscriptCheckMode ? (
        <ErrorBoundary>
          <TranscriptCheckView />
        </ErrorBoundary>
      ) : isComparisonMode ? (
        <ComparisonView />
      ) : (
        <div style={{
          display: 'flex',
          height: '100%',
          width: '100%',
          backgroundColor: '#0f172a'
        }}>
          {/* Left Panel - Entity/Relation/Validation Tabs */}
          <div style={{
            width: `${leftPanelWidth}px`,
            height: '100%',
            borderRight: '1px solid #334155',
            flexShrink: 0,
            overflow: 'hidden'
          }}>
            {isLoading ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                backgroundColor: '#1e293b'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
                  <p style={{ color: '#94a3b8' }}>Loading...</p>
                </div>
              </div>
            ) : currentBulletin ? (
              <RightPanel
                onAddEntity={handleAddEntityFromForm}
                onEditEntity={openEditEntityModal}
                onAddRelation={handleAddRelationFromForm}
                onEditRelation={openEditRelationModal}
              />
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                backgroundColor: '#1e293b'
              }}>
                <div style={{ textAlign: 'center', padding: '32px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', color: '#f1f5f9' }}>Welcome</h2>
                  <p style={{ color: '#94a3b8' }}>Select a bulletin from the sidebar</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Graph & Text Views */}
          <div style={{
            flex: 1,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0
          }}>
            {currentBulletin ? (
              <>
                {/* Tabs Header */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  padding: '0 16px',
                  flexShrink: 0
                }}>
                  <button
                    onClick={() => setActiveTab('graph')}
                    style={{
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: activeTab === 'graph' ? '#f8fafc' : '#94a3b8',
                      borderBottom: activeTab === 'graph' ? '2px solid #6366f1' : '2px solid transparent',
                      backgroundColor: activeTab === 'graph' ? '#1e293b' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      border: 'none'
                    }}
                  >
                    <Network size={16} />
                    Relation Graph
                  </button>
                  <button
                    onClick={() => setActiveTab('text')}
                    style={{
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: activeTab === 'text' ? '#f8fafc' : '#94a3b8',
                      borderBottom: activeTab === 'text' ? '2px solid #6366f1' : '2px solid transparent',
                      backgroundColor: activeTab === 'text' ? '#1e293b' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      border: 'none'
                    }}
                  >
                    <FileText size={16} />
                    Text Views
                  </button>
                </div>

                {/* Content Area */}
                <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                  {activeTab === 'graph' && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                      <GraphPanel bulletin={currentBulletin} />
                    </div>
                  )}
                  {activeTab === 'text' && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                      <MainView onAddEntity={openCreateEntityModal} />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#64748b'
              }}>
                Select a bulletin to view details
              </div>
            )}
          </div>
        </div>
      )}

      <EntityModal isOpen={isEntityModalOpen} onClose={() => setIsEntityModalOpen(false)} onSave={handleSaveEntity} initialEntity={selectedEntity} mode={entityModalMode} />
      <RelationModal isOpen={isRelationModalOpen} onClose={() => setIsRelationModalOpen(false)} onSave={handleSaveRelation} initialRelation={selectedRelation} allEntities={allEntities} mode={relationModalMode} />
    </Layout>
  );
}

export default App;
