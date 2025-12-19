import React, { useState } from 'react';
import { Plus, User, Building, MapPin, BookOpen, Calendar, Box, Link } from 'lucide-react';
import type { Entity, Relation } from '../types';

interface QuickAddFormProps {
    allEntities: Entity[];
    onAddEntity: (entity: Entity) => void;
    onAddRelation: (relation: Relation) => void;
}

type AddMode = 'entity' | 'relation';

export const QuickAddForm: React.FC<QuickAddFormProps> = ({ allEntities, onAddEntity, onAddRelation }) => {
    const [mode, setMode] = useState<AddMode>('entity');

    // Entity fields
    const [entityName, setEntityName] = useState('');
    const [entityType, setEntityType] = useState<string>('person');

    // Relation fields
    const [sourceId, setSourceId] = useState('');
    const [targetId, setTargetId] = useState('');
    const [relationType, setRelationType] = useState('');

    const entityTypes = [
        { value: 'person', label: 'Person', icon: <User size={12} /> },
        { value: 'organization', label: 'Organization', icon: <Building size={12} /> },
        { value: 'location', label: 'Location', icon: <MapPin size={12} /> },
        { value: 'publication', label: 'Publication', icon: <BookOpen size={12} /> },
        { value: 'event', label: 'Event', icon: <Calendar size={12} /> },
        { value: 'artifact', label: 'Artifact', icon: <Box size={12} /> },
    ];

    const handleAddEntity = () => {
        if (!entityName.trim()) {
            alert('Please enter an entity name');
            return;
        }

        const newEntity: Entity = {
            id: `${entityType}:${Date.now()}`,
            name: entityName.trim(),
            text_span: entityName.trim(),
            entity_type: entityType as any,
            description: ''
        };

        // If publication, set title as well
        if (entityType === 'publication') {
            (newEntity as any).title = entityName.trim();
        }

        console.log('QuickAddForm: Adding entity', newEntity);
        onAddEntity(newEntity);
        setEntityName('');
    };

    const handleAddRelation = () => {
        if (!sourceId || !targetId || !relationType.trim()) {
            alert('Please fill in all relation fields');
            return;
        }

        const newRelation: Relation = {
            source_id: sourceId,
            target_id: targetId,
            relation_type: relationType.trim(),
            certainty: 1.0
        };

        console.log('QuickAddForm: Adding relation', newRelation);
        onAddRelation(newRelation);
        setSourceId('');
        setTargetId('');
        setRelationType('');
    };

    const inputStyle = {
        width: '100%',
        padding: '8px 10px',
        borderRadius: '6px',
        border: '1px solid #475569',
        backgroundColor: '#1e293b',
        color: '#f1f5f9',
        fontSize: '12px',
        outline: 'none'
    };

    const selectStyle = {
        ...inputStyle,
        cursor: 'pointer'
    };

    return (
        <div style={{
            padding: '12px',
            borderTop: '1px solid #334155',
            backgroundColor: '#0f172a'
        }}>
            {/* Mode Toggle */}
            <div style={{
                display: 'flex',
                gap: '4px',
                marginBottom: '10px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                padding: '3px'
            }}>
                <button
                    onClick={() => setMode('entity')}
                    style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        backgroundColor: mode === 'entity' ? '#6366f1' : 'transparent',
                        color: mode === 'entity' ? '#fff' : '#94a3b8'
                    }}
                >
                    <User size={12} />
                    Entity
                </button>
                <button
                    onClick={() => setMode('relation')}
                    style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        backgroundColor: mode === 'relation' ? '#6366f1' : 'transparent',
                        color: mode === 'relation' ? '#fff' : '#94a3b8'
                    }}
                >
                    <Link size={12} />
                    Relation
                </button>
            </div>

            {/* Entity Form */}
            {mode === 'entity' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                        type="text"
                        placeholder="Entity name..."
                        value={entityName}
                        onChange={(e) => setEntityName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddEntity()}
                        style={inputStyle}
                    />
                    <div style={{ display: 'flex', gap: '6px' }}>
                        <select
                            value={entityType}
                            onChange={(e) => setEntityType(e.target.value)}
                            style={{ ...selectStyle, flex: 1 }}
                        >
                            {entityTypes.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                        <button
                            onClick={handleAddEntity}
                            style={{
                                padding: '8px 14px',
                                borderRadius: '6px',
                                border: 'none',
                                backgroundColor: '#22c55e',
                                color: 'white',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}
                        >
                            <Plus size={14} />
                            Add
                        </button>
                    </div>
                </div>
            )}

            {/* Relation Form */}
            {mode === 'relation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <select
                        value={sourceId}
                        onChange={(e) => setSourceId(e.target.value)}
                        style={selectStyle}
                    >
                        <option value="">-- Source Entity --</option>
                        {allEntities.map(e => (
                            <option key={e.id} value={e.id}>{e.name} ({e.entity_type})</option>
                        ))}
                    </select>
                    <select
                        value={relationType}
                        onChange={(e) => setRelationType(e.target.value)}
                        style={selectStyle}
                    >
                        <option value="">-- Relation Type --</option>
                        <option value="member_of">member_of</option>
                        <option value="located_in">located_in</option>
                        <option value="participated_in">participated_in</option>
                        <option value="occurred_at">occurred_at</option>
                        <option value="gave_speech">gave_speech</option>
                        <option value="authored">authored</option>
                        <option value="signed">signed</option>
                        <option value="produced">produced</option>
                        <option value="published">published</option>
                        <option value="part_of">part_of</option>
                        <option value="caused">caused</option>
                        <option value="opposed">opposed</option>
                        <option value="supported">supported</option>
                        <option value="reported_on">reported_on</option>
                        <option value="affected">affected</option>
                        <option value="succeeded_by">succeeded_by</option>
                        <option value="preceded_by">preceded_by</option>
                        <option value="supervised_by">supervised_by</option>
                    </select>
                    <select
                        value={targetId}
                        onChange={(e) => setTargetId(e.target.value)}
                        style={selectStyle}
                    >
                        <option value="">-- Target Entity --</option>
                        {allEntities.map(e => (
                            <option key={e.id} value={e.id}>{e.name} ({e.entity_type})</option>
                        ))}
                    </select>
                    <button
                        onClick={handleAddRelation}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: '#22c55e',
                            color: 'white',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px'
                        }}
                    >
                        <Plus size={14} />
                        Add Relation
                    </button>
                </div>
            )}
        </div>
    );
};
