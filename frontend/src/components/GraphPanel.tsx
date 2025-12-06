import React from 'react';
import { RelationGraph } from './RelationGraph';
import type { BulletinExtraction } from '../types';

interface GraphPanelProps {
    bulletin: BulletinExtraction | null;
}

export const GraphPanel: React.FC<GraphPanelProps> = ({ bulletin }) => {
    if (!bulletin) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                backgroundColor: '#0f172a'
            }}>
                <div style={{ textAlign: 'center', padding: '32px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>🔗</div>
                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: '#94a3b8' }}>
                        No Document Selected
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '13px' }}>
                        Select a document to view the relation graph
                    </p>
                </div>
            </div>
        );
    }

    const hasEntities = (
        bulletin.people?.length > 0 ||
        bulletin.organizations?.length > 0 ||
        bulletin.locations?.length > 0 ||
        bulletin.publications?.length > 0 ||
        bulletin.events?.length > 0 ||
        bulletin.artifacts?.length > 0
    );

    const totalEntities = (
        (bulletin.people?.length || 0) +
        (bulletin.organizations?.length || 0) +
        (bulletin.locations?.length || 0) +
        (bulletin.publications?.length || 0) +
        (bulletin.events?.length || 0) +
        (bulletin.artifacts?.length || 0)
    );

    const relationCount = bulletin.relations?.length || 0;

    if (!hasEntities) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                backgroundColor: '#0f172a'
            }}>
                <div style={{ textAlign: 'center', padding: '32px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>📊</div>
                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: '#94a3b8' }}>
                        No Entities Found
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '13px' }}>
                        Add entities to visualize relationships
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            backgroundColor: '#0f172a'
        }}>
            {/* Header - 50px fixed */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 20px',
                borderBottom: '1px solid #334155',
                background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                height: '50px',
                flexShrink: 0
            }}>
                <h3 style={{ fontWeight: 600, fontSize: '14px', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>🔗</span>
                    Relation Graph
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        background: '#1e293b'
                    }}>
                        <span style={{ color: '#60a5fa', fontSize: '10px' }}>●</span>
                        <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 500 }}>
                            {totalEntities} entities
                        </span>
                    </div>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        background: '#1e293b'
                    }}>
                        <span style={{ color: '#4ade80', fontSize: '10px' }}>●</span>
                        <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 500 }}>
                            {relationCount} relations
                        </span>
                    </div>
                </div>
            </div>

            {/* Graph - remaining height */}
            <div style={{ height: 'calc(100% - 50px)', width: '100%' }}>
                <RelationGraph bulletin={bulletin} />
            </div>
        </div>
    );
};
