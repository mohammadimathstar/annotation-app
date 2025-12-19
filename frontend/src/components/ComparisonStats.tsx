import React from 'react';
import type { ComparisonStats as Stats } from '../utils/comparisonUtils';

interface ComparisonStatsProps {
    stats: Stats;
    llmAName: string;
    llmBName: string;
}

export const ComparisonStats: React.FC<ComparisonStatsProps> = ({ stats, llmAName, llmBName }) => {
    const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '12px',
            padding: '16px',
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            border: '1px solid #334155'
        }}>
            {/* Entity Similarity */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#4ade80' }}>
                    {formatPercent(stats.entitySimilarity)}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Entity Similarity
                </div>
            </div>

            {/* Relation Similarity */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#60a5fa' }}>
                    {formatPercent(stats.relationSimilarity)}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Relation Similarity
                </div>
            </div>

            {/* Matching Entities */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#22c55e' }}>
                    {stats.matchingEntities}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Matching Entities
                </div>
            </div>

            {/* Entity Counts */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#3b82f6' }}>
                            {stats.entityCountA}
                        </div>
                        <div style={{ fontSize: '9px', color: '#60a5fa' }}>{llmAName}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#a855f7' }}>
                            {stats.entityCountB}
                        </div>
                        <div style={{ fontSize: '9px', color: '#c084fc' }}>{llmBName}</div>
                    </div>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Total Entities
                </div>
            </div>

            {/* Relation Counts */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#3b82f6' }}>
                            {stats.relationCountA}
                        </div>
                        <div style={{ fontSize: '9px', color: '#60a5fa' }}>{llmAName}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#a855f7' }}>
                            {stats.relationCountB}
                        </div>
                        <div style={{ fontSize: '9px', color: '#c084fc' }}>{llmBName}</div>
                    </div>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Total Relations
                </div>
            </div>

            {/* Matching Relations */}
            <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#0f172a',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#22c55e' }}>
                    {stats.matchingRelations}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase' }}>
                    Matching Relations
                </div>
            </div>
        </div>
    );
};
