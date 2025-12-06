import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { ChevronDown, ChevronRight, User, Building, MapPin, BookOpen, Calendar, Box, Edit2, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import type { Entity, Relation } from '../types';
import { validateBulletin } from '../utils/validation';
import type { ValidationError } from '../utils/validation';
import { QuickAddForm } from './QuickAddForm';

const EntitySection: React.FC<{
  title: string;
  entities: Entity[];
  icon: React.ReactNode;
  iconColor: string;
  onEdit: (entity: Entity) => void;
  onDelete: (id: string, type: string) => void;
  onRename: (entity: Entity, newName: string) => void;
}> = ({ title, entities, icon, iconColor, onEdit, onDelete, onRename }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const startEditing = (entity: Entity) => {
    setEditingId(entity.id);
    setEditValue(entity.name);
  };

  const saveEdit = (entity: Entity) => {
    if (editValue.trim() && editValue !== entity.name) {
      onRename(entity, editValue.trim());
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, entity: Entity) => {
    if (e.key === 'Enter') {
      saveEdit(entity);
    } else if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  if (entities.length === 0) return null;

  return (
    <div style={{ marginBottom: '16px' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center w-full text-left p-3 rounded-lg transition-colors"
        style={{ backgroundColor: '#334155' }}
      >
        {isOpen ? <ChevronDown size={16} style={{ color: '#94a3b8' }} /> : <ChevronRight size={16} style={{ color: '#94a3b8' }} />}
        <span className="ml-2 font-bold text-sm uppercase tracking-wider flex items-center" style={{ color: iconColor }}>
          {icon}
          <span className="ml-2" style={{ color: '#e2e8f0' }}>{title}</span>
          <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: '#475569', color: '#cbd5e1' }}>
            {entities.length}
          </span>
        </span>
      </button>

      {isOpen && (
        <ul className="space-y-2 mt-2 pl-1">
          {entities.map(entity => (
            <li
              key={entity.id}
              className="text-sm p-3 rounded-lg transition-colors group relative"
              style={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
            >
              <div className="flex items-start justify-between">
                <div className="font-medium pr-8 flex-1" style={{ color: '#f1f5f9' }}>
                  {editingId === entity.id ? (
                    <input
                      ref={inputRef}
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(entity)}
                      onKeyDown={(e) => handleKeyDown(e, entity)}
                      className="w-full bg-slate-800 text-white px-1 py-0.5 rounded border border-slate-600 focus:border-indigo-500 outline-none"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      onClick={() => startEditing(entity)}
                      className="cursor-text hover:text-indigo-400 transition-colors border-b border-transparent hover:border-indigo-400 border-dashed"
                      title="Click to rename"
                    >
                      {entity.name}
                    </span>
                  )}
                </div>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ml-2"
                  style={{ backgroundColor: iconColor + '33', color: iconColor }}
                >
                  {entity.entity_type.slice(0, 3)}
                </span>
              </div>
              {entity.description && (
                <div className="text-xs mt-1 line-clamp-2" style={{ color: '#94a3b8' }}>{entity.description}</div>
              )}

              <div
                className="absolute top-2 right-2 hidden group-hover:flex space-x-1 rounded-lg p-1"
                style={{ backgroundColor: '#0f172a' }}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(entity); }}
                  className="p-1.5 rounded transition-colors"
                  style={{ color: '#94a3b8' }}
                  title="Edit Details"
                >
                  <Edit2 size={12} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(entity.id, entity.entity_type); }}
                  className="p-1.5 rounded transition-colors"
                  style={{ color: '#94a3b8' }}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface RightPanelProps {
  onAddEntity: (entity?: Entity) => void;
  onEditEntity: (entity: Entity) => void;
  onAddRelation: (relation?: Relation) => void;
  onEditRelation: (relation: Relation, index: number) => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({ onAddEntity, onEditEntity, onAddRelation, onEditRelation }) => {
  const { currentBulletin, updateEntity, deleteEntity, updateRelation, deleteRelation } = useStore();
  const [activeTab, setActiveTab] = useState<'entities' | 'relations' | 'validation'>('entities');

  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Inline editing state for relations
  const [editingRelationIndex, setEditingRelationIndex] = useState<number | null>(null);
  const [editRelationField, setEditRelationField] = useState<'source' | 'target' | 'type' | null>(null);
  const [editRelationValue, setEditRelationValue] = useState('');
  const relationInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingRelationIndex !== null && relationInputRef.current) {
      relationInputRef.current.focus();
    }
  }, [editingRelationIndex]);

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

  const filteredEntities = useMemo(() => {
    const empty = { people: [], organizations: [], locations: [], publications: [], events: [], artifacts: [] };
    if (!currentBulletin) return empty;

    const base = {
      people: currentBulletin.people || [],
      organizations: currentBulletin.organizations || [],
      locations: currentBulletin.locations || [],
      publications: currentBulletin.publications || [],
      events: currentBulletin.events || [],
      artifacts: currentBulletin.artifacts || []
    };

    if (!searchQuery) return base;

    const lowerQuery = searchQuery.toLowerCase();
    const filter = (list: Entity[]) => list.filter(e =>
      e.name.toLowerCase().includes(lowerQuery) ||
      (e.description && e.description.toLowerCase().includes(lowerQuery))
    );

    return {
      people: filter(base.people),
      organizations: filter(base.organizations),
      locations: filter(base.locations),
      publications: filter(base.publications),
      events: filter(base.events),
      artifacts: filter(base.artifacts)
    };
  }, [currentBulletin, searchQuery]);

  useEffect(() => {
    if (currentBulletin) {
      setValidationErrors(validateBulletin(currentBulletin));
    }
  }, [currentBulletin]);

  const getEntityName = (id: string) => {
    const entity = allEntities.find(e => e.id === id);
    return entity ? entity.name : id;
  };

  if (!currentBulletin) {
    return (
      <div className="flex items-center justify-center h-full" style={{ backgroundColor: '#1e293b' }}>
        <div className="text-center p-8">
          <div className="text-5xl mb-4">📝</div>
          <p style={{ color: '#94a3b8' }}>Select a bulletin</p>
        </div>
      </div>
    );
  }

  const handleDeleteEntity = (id: string, type: string) => { if (confirm('Delete?')) deleteEntity(id, type); };
  const handleRenameEntity = (entity: Entity, newName: string) => {
    updateEntity({ ...entity, name: newName });
  };

  const handleDeleteRelation = (index: number) => { if (confirm('Delete?')) deleteRelation(index); };

  const saveRelationEdit = (relation: Relation, index: number) => {
    if (editRelationValue.trim() && editRelationValue !== relation.relation_type) {
      updateRelation({ ...relation, relation_type: editRelationValue.trim() }, index);
    }
    setEditingRelationIndex(null);
  };

  const tabStyle = (active: boolean) => ({
    flex: 1,
    padding: '14px 16px',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center' as const,
    cursor: 'pointer',
    borderBottom: active ? '2px solid var(--accent-primary)' : '2px solid transparent',
    backgroundColor: active ? 'var(--bg-tertiary)' : 'transparent',
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    transition: 'all 0.2s ease'
  });

  return (
    <div className="flex flex-col h-full relative" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      {/* Tabs */}
      <div className="flex" style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '1px solid var(--border-subtle)' }}>
        <button style={tabStyle(activeTab === 'entities')} onClick={() => setActiveTab('entities')}>
          <User size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
          Entities
        </button>
        <button style={tabStyle(activeTab === 'relations')} onClick={() => setActiveTab('relations')}>
          <span style={{ marginRight: '6px' }}>🔗</span>
          Relations
        </button>
        <button style={{ ...tabStyle(activeTab === 'validation'), position: 'relative' }} onClick={() => setActiveTab('validation')}>
          <CheckCircle size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
          Validation
          {validationErrors.length > 0 && (
            <span style={{
              position: 'absolute',
              top: '10px',
              right: '12px',
              width: '8px',
              height: '8px',
              backgroundColor: 'var(--accent-danger)',
              borderRadius: '9999px',
              boxShadow: '0 0 6px rgba(239, 68, 68, 0.5)'
            }}></span>
          )}
        </button>
      </div>

      {/* Search */}
      {activeTab === 'entities' && (
        <div style={{ padding: '12px', borderBottom: '1px solid #334155' }}>
          <input
            type="text"
            placeholder="🔍 Search entities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm"
            style={{ backgroundColor: '#334155', border: '1px solid #475569', color: '#f1f5f9', outline: 'none' }}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        {activeTab === 'entities' && (
          <>
            <EntitySection title="People" entities={filteredEntities.people} icon={<User size={14} />} iconColor="#60a5fa" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
            <EntitySection title="Organizations" entities={filteredEntities.organizations} icon={<Building size={14} />} iconColor="#a78bfa" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
            <EntitySection title="Locations" entities={filteredEntities.locations} icon={<MapPin size={14} />} iconColor="#4ade80" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
            <EntitySection title="Publications" entities={filteredEntities.publications} icon={<BookOpen size={14} />} iconColor="#fbbf24" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
            <EntitySection title="Events" entities={filteredEntities.events} icon={<Calendar size={14} />} iconColor="#f87171" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
            <EntitySection title="Artifacts" entities={filteredEntities.artifacts} icon={<Box size={14} />} iconColor="#818cf8" onEdit={onEditEntity} onDelete={handleDeleteEntity} onRename={handleRenameEntity} />
          </>
        )}

        {activeTab === 'relations' && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
              Relations ({currentBulletin.relations.length})
            </h4>
            <ul className="space-y-2">
              {currentBulletin.relations.map((rel, idx) => (
                <li key={idx} className="text-sm p-3 rounded-lg group relative" style={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}>
                  <div className="flex items-center space-x-2 mb-2 flex-wrap gap-y-2">
                    {/* Source Entity Editing */}
                    {editingRelationIndex === idx && editRelationField === 'source' ? (
                      <select
                        autoFocus
                        value={rel.source_id}
                        onChange={(e) => {
                          updateRelation({ ...rel, source_id: e.target.value }, idx);
                          setEditingRelationIndex(null);
                          setEditRelationField(null);
                        }}
                        onBlur={() => { setEditingRelationIndex(null); setEditRelationField(null); }}
                        className="text-xs px-1 py-0.5 rounded bg-slate-800 text-white border border-slate-600 outline-none max-w-[120px]"
                      >
                        {allEntities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                      </select>
                    ) : (
                      <span
                        className="font-medium px-2 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity border-b border-dashed border-transparent hover:border-blue-400"
                        style={{ backgroundColor: '#3b82f620', color: '#60a5fa' }}
                        onClick={() => { setEditingRelationIndex(idx); setEditRelationField('source'); }}
                        title="Click to change Source Entity"
                      >
                        {getEntityName(rel.source_id)}
                      </span>
                    )}

                    <span style={{ color: '#6366f1' }}>→</span>

                    {/* Target Entity Editing */}
                    {editingRelationIndex === idx && editRelationField === 'target' ? (
                      <select
                        autoFocus
                        value={rel.target_id}
                        onChange={(e) => {
                          updateRelation({ ...rel, target_id: e.target.value }, idx);
                          setEditingRelationIndex(null);
                          setEditRelationField(null);
                        }}
                        onBlur={() => { setEditingRelationIndex(null); setEditRelationField(null); }}
                        className="text-xs px-1 py-0.5 rounded bg-slate-800 text-white border border-slate-600 outline-none max-w-[120px]"
                      >
                        {allEntities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                      </select>
                    ) : (
                      <span
                        className="font-medium px-2 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity border-b border-dashed border-transparent hover:border-purple-400"
                        style={{ backgroundColor: '#8b5cf620', color: '#a78bfa' }}
                        onClick={() => { setEditingRelationIndex(idx); setEditRelationField('target'); }}
                        title="Click to change Target Entity"
                      >
                        {getEntityName(rel.target_id)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Relation Type Editing */}
                    {editingRelationIndex === idx && editRelationField === 'type' ? (
                      <div className="flex-1 mr-2">
                        <input
                          list="relation-types-inline"
                          autoFocus
                          value={editRelationValue}
                          onChange={(e) => setEditRelationValue(e.target.value)}
                          onBlur={() => {
                            if (editRelationValue.trim() && editRelationValue !== rel.relation_type) {
                              updateRelation({ ...rel, relation_type: editRelationValue.trim() }, idx);
                            }
                            setEditingRelationIndex(null);
                            setEditRelationField(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (editRelationValue.trim() && editRelationValue !== rel.relation_type) {
                                updateRelation({ ...rel, relation_type: editRelationValue.trim() }, idx);
                              }
                              setEditingRelationIndex(null);
                              setEditRelationField(null);
                            } else if (e.key === 'Escape') {
                              setEditingRelationIndex(null);
                              setEditRelationField(null);
                            }
                          }}
                          className="text-xs px-2 py-1 rounded font-medium bg-slate-800 text-white border border-slate-600 focus:border-indigo-500 outline-none w-full"
                        />
                        <datalist id="relation-types-inline">
                          <option value="member_of" />
                          <option value="located_in" />
                          <option value="participant_in" />
                          <option value="author_of" />
                          <option value="associated_with" />
                        </datalist>
                      </div>
                    ) : (
                      <span
                        className="text-xs px-2 py-1 rounded font-medium cursor-pointer hover:bg-indigo-900/50 transition-colors border-b border-transparent hover:border-indigo-500/50 border-dashed"
                        style={{ backgroundColor: '#6366f120', color: '#a5b4fc' }}
                        onClick={() => { setEditingRelationIndex(idx); setEditRelationField('type'); setEditRelationValue(rel.relation_type); }}
                        title="Click to rename relation type"
                      >
                        {rel.relation_type}
                      </span>
                    )}
                    <span className="text-xs flex-shrink-0" style={{ color: '#64748b' }}>conf: {rel.certainty || 'N/A'}</span>
                  </div>
                  <div className="absolute top-2 right-2 hidden group-hover:flex space-x-1 rounded p-1" style={{ backgroundColor: '#1e293b' }}>
                    <button onClick={() => onEditRelation(rel, idx)} className="p-1" style={{ color: '#94a3b8' }} title="Edit Details"><Edit2 size={12} /></button>
                    <button onClick={() => handleDeleteRelation(idx)} className="p-1" style={{ color: '#94a3b8' }} title="Delete"><Trash2 size={12} /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'validation' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold" style={{ color: '#f1f5f9' }}>Validation</h3>
            {validationErrors.length === 0 ? (
              <div className="flex items-center p-4 rounded-xl" style={{ backgroundColor: '#22c55e20', border: '1px solid #22c55e40' }}>
                <CheckCircle size={20} style={{ color: '#4ade80', marginRight: '12px' }} />
                <div>
                  <div className="font-bold" style={{ color: '#4ade80' }}>All Clear!</div>
                  <div className="text-sm" style={{ color: '#86efac' }}>No issues found.</div>
                </div>
              </div>
            ) : (
              <ul className="space-y-2">
                {validationErrors.map((error, idx) => (
                  <li key={idx} className="p-3 rounded-lg flex items-start" style={{
                    backgroundColor: error.type === 'error' ? '#ef444420' : '#eab30820',
                    border: error.type === 'error' ? '1px solid #ef444440' : '1px solid #eab30840'
                  }}>
                    <AlertTriangle size={16} style={{ color: error.type === 'error' ? '#f87171' : '#fbbf24', marginRight: '8px', marginTop: '2px', flexShrink: 0 }} />
                    <span className="text-sm" style={{ color: error.type === 'error' ? '#fca5a5' : '#fde047' }}>{error.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      {/* Quick Add Form */}
      <QuickAddForm
        allEntities={allEntities}
        onAddEntity={(entity) => onAddEntity(entity)}
        onAddRelation={(relation) => onAddRelation(relation)}
      />
    </div>
  );
};
