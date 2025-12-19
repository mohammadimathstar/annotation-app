import React from 'react';
import { User, Building, MapPin, BookOpen, Calendar, Box } from 'lucide-react';
import type { Entity, BulletinExtraction } from '../types';
import { compareEntities, getAllEntities, entityKey } from '../utils/comparisonUtils';

interface EntityComparisonPanelProps {
    bulletinA: BulletinExtraction;
    bulletinB: BulletinExtraction;
    llmAName: string;
    llmBName: string;
}

const entityTypeConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    person: { icon: <User size={12} />, color: '#60a5fa', label: 'People' },
    organization: { icon: <Building size={12} />, color: '#a78bfa', label: 'Organizations' },
    location: { icon: <MapPin size={12} />, color: '#4ade80', label: 'Locations' },
    publication: { icon: <BookOpen size={12} />, color: '#fbbf24', label: 'Publications' },
    event: { icon: <Calendar size={12} />, color: '#f87171', label: 'Events' },
    artifact: { icon: <Box size={12} />, color: '#818cf8', label: 'Artifacts' }
};

const EntityCard: React.FC<{
    entity: Entity;
    status: 'matching' | 'unique-a' | 'unique-b';
}> = ({ entity, status }) => {
    const config = entityTypeConfig[entity.entity_type] || { icon: null, color: '#94a3b8', label: 'Unknown' };

    const statusColors = {
        'matching': { bg: 'rgba(34, 197, 94, 0.1)', border: 'rgba(34, 197, 94, 0.3)', indicator: '#22c55e' },
        'unique-a': { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)', indicator: '#3b82f6' },
        'unique-b': { bg: 'rgba(168, 85, 247, 0.1)', border: 'rgba(168, 85, 247, 0.3)', indicator: '#a855f7' }
    };

    const colors = statusColors[status];

    return (
        <div style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: colors.bg,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px'
        }}>
            {/* Status Indicator */}
            <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: colors.indicator,
                marginTop: '4px',
                flexShrink: 0
            }} />

            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px'
                }}>
                    <span style={{
                        fontWeight: 600,
                        fontSize: '13px',
                        color: '#f1f5f9',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        {entity.name}
                    </span>
                    <span style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: config.color + '30',
                        color: config.color,
                        textTransform: 'uppercase',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        flexShrink: 0
                    }}>
                        {config.icon}
                        {entity.entity_type.slice(0, 3)}
                    </span>
                </div>
                {entity.description && (
                    <div style={{
                        fontSize: '11px',
                        color: '#94a3b8',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        {entity.description}
                    </div>
                )}
            </div>
        </div>
    );
};

export const EntityComparisonPanel: React.FC<EntityComparisonPanelProps> = ({
    bulletinA,
    bulletinB,
    llmAName,
    llmBName
}) => {
    const comparison = compareEntities(bulletinA, bulletinB);
    const entitiesA = getAllEntities(bulletinA);
    const entitiesB = getAllEntities(bulletinB);

    // Create sets for quick lookup
    const matchingKeysA = new Set(comparison.matchingA.map(entityKey));
    const matchingKeysB = new Set(comparison.matchingB.map(entityKey));

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            height: '100%',
            overflow: 'hidden'
        }}>
            {/* LLM A Panel */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
                backgroundColor: '#0f172a',
                borderRadius: '12px',
                border: '1px solid #334155'
            }}>
                <div style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: '#3b82f6'
                        }} />
                        <span style={{ fontWeight: 600, fontSize: '13px', color: '#60a5fa' }}>
                            {llmAName}
                        </span>
                    </div>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {entitiesA.length} entities
                    </span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {entitiesA.map((entity, idx) => (
                            <EntityCard
                                key={entity.id || idx}
                                entity={entity}
                                status={matchingKeysA.has(entityKey(entity)) ? 'matching' : 'unique-a'}
                            />
                        ))}
                        {entitiesA.length === 0 && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                                No entities found
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* LLM B Panel */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
                backgroundColor: '#0f172a',
                borderRadius: '12px',
                border: '1px solid #334155'
            }}>
                <div style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: '#a855f7'
                        }} />
                        <span style={{ fontWeight: 600, fontSize: '13px', color: '#c084fc' }}>
                            {llmBName}
                        </span>
                    </div>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {entitiesB.length} entities
                    </span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {entitiesB.map((entity, idx) => (
                            <EntityCard
                                key={entity.id || idx}
                                entity={entity}
                                status={matchingKeysB.has(entityKey(entity)) ? 'matching' : 'unique-b'}
                            />
                        ))}
                        {entitiesB.length === 0 && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                                No entities found
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Legend component for the color coding
export const EntityLegend: React.FC = () => (
    <div style={{
        display: 'flex',
        gap: '16px',
        padding: '8px 12px',
        fontSize: '11px',
        color: '#94a3b8'
    }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
            <span>Matching</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }} />
            <span>Only in LLM A</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a855f7' }} />
            <span>Only in LLM B</span>
        </div>
    </div>
);
