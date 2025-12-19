import React from 'react';
import type { Relation, BulletinExtraction } from '../types';
import { compareRelations, getAllEntities, normalizeEntityName } from '../utils/comparisonUtils';

interface RelationComparisonPanelProps {
    bulletinA: BulletinExtraction;
    bulletinB: BulletinExtraction;
    llmAName: string;
    llmBName: string;
}

const RelationCard: React.FC<{
    relation: Relation;
    entities: { id: string; name: string }[];
    status: 'matching' | 'unique-a' | 'unique-b';
}> = ({ relation, entities, status }) => {
    const getEntityName = (id: string) => {
        const entity = entities.find(e => e.id === id);
        return entity ? entity.name : id;
    };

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
                marginTop: '6px',
                flexShrink: 0
            }} />

            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flexWrap: 'wrap'
                }}>
                    <span style={{
                        fontWeight: 600,
                        fontSize: '12px',
                        color: '#60a5fa',
                        padding: '2px 8px',
                        backgroundColor: 'rgba(59, 130, 246, 0.2)',
                        borderRadius: '4px'
                    }}>
                        {getEntityName(relation.source_id)}
                    </span>
                    <span style={{
                        color: '#6366f1',
                        fontSize: '14px'
                    }}>→</span>
                    <span style={{
                        fontWeight: 600,
                        fontSize: '12px',
                        color: '#a78bfa',
                        padding: '2px 8px',
                        backgroundColor: 'rgba(167, 139, 250, 0.2)',
                        borderRadius: '4px'
                    }}>
                        {getEntityName(relation.target_id)}
                    </span>
                </div>
                <div style={{
                    marginTop: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    <span style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: '#6366f130',
                        color: '#a5b4fc',
                        fontWeight: 500
                    }}>
                        {relation.relation_type}
                    </span>
                    {relation.certainty !== undefined && (
                        <span style={{ fontSize: '10px', color: '#64748b' }}>
                            conf: {relation.certainty}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export const RelationComparisonPanel: React.FC<RelationComparisonPanelProps> = ({
    bulletinA,
    bulletinB,
    llmAName,
    llmBName
}) => {
    const comparison = compareRelations(bulletinA, bulletinB);
    const entitiesA = getAllEntities(bulletinA);
    const entitiesB = getAllEntities(bulletinB);
    const allEntities = [...entitiesA, ...entitiesB];

    // Create a relation key for comparison
    const makeRelKey = (rel: Relation) => {
        const sourceName = allEntities.find(e => e.id === rel.source_id)?.name || rel.source_id;
        const targetName = allEntities.find(e => e.id === rel.target_id)?.name || rel.target_id;
        return `${normalizeEntityName(sourceName)}|${rel.relation_type.toLowerCase()}|${normalizeEntityName(targetName)}`;
    };

    // Create sets for matching relations
    const matchingKeysA = new Set(comparison.matchingA.map(makeRelKey));
    const matchingKeysB = new Set(comparison.matchingB.map(makeRelKey));

    const relationsA = bulletinA.relations || [];
    const relationsB = bulletinB.relations || [];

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
                        {relationsA.length} relations
                    </span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {relationsA.map((relation, idx) => (
                            <RelationCard
                                key={idx}
                                relation={relation}
                                entities={allEntities}
                                status={matchingKeysA.has(makeRelKey(relation)) ? 'matching' : 'unique-a'}
                            />
                        ))}
                        {relationsA.length === 0 && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                                No relations found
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
                        {relationsB.length} relations
                    </span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {relationsB.map((relation, idx) => (
                            <RelationCard
                                key={idx}
                                relation={relation}
                                entities={allEntities}
                                status={matchingKeysB.has(makeRelKey(relation)) ? 'matching' : 'unique-b'}
                            />
                        ))}
                        {relationsB.length === 0 && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                                No relations found
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Legend component for the color coding
export const RelationLegend: React.FC = () => (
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
