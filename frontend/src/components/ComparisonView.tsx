import React, { useState, useMemo, Component, type ErrorInfo } from 'react';
import { useStore } from '../store';
import { ComparisonStats } from './ComparisonStats';
import { EntityComparisonPanel, EntityLegend } from './EntityComparisonPanel';
import { RelationComparisonPanel, RelationLegend } from './RelationComparisonPanel';
import { calculateComparisonStats } from '../utils/comparisonUtils';
import { Users, Link2, Loader2 } from 'lucide-react';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("ComparisonView Error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '20px', color: 'red', backgroundColor: '#1a1a1a', height: '100%', overflow: 'auto' }}>
                    <h2>Something went wrong.</h2>
                    <pre>{this.state.error?.toString()}</pre>
                    <pre>{this.state.error?.stack}</pre>
                </div>
            );
        }

        return this.props.children;
    }
}

export const ComparisonView: React.FC = () => {
    return (
        <ErrorBoundary>
            <ComparisonViewContent />
        </ErrorBoundary>
    );
};

const ComparisonViewContent: React.FC = () => {
    const {
        currentLlmABulletin,
        currentLlmBBulletin,
        llmAInfo,
        llmBInfo,
        comparisonIndex,
        isLoading
    } = useStore();

    const [activeTab, setActiveTab] = useState<'entities' | 'relations'>('entities');

    const llmAName = llmAInfo?.name || 'LLM A';
    const llmBName = llmBInfo?.name || 'LLM B';

    const stats = useMemo(() => {
        if (!currentLlmABulletin || !currentLlmBBulletin) return null;
        return calculateComparisonStats(currentLlmABulletin, currentLlmBBulletin);
    }, [currentLlmABulletin, currentLlmBBulletin]);

    const content = () => {
        // Show loading state
        if (isLoading) {
            return (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    backgroundColor: '#0f172a'
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <Loader2 className="animate-spin" size={40} style={{ color: '#6366f1', margin: '0 auto 16px' }} />
                        <p style={{ color: '#94a3b8' }}>Loading comparison data...</p>
                    </div>
                </div>
            );
        }

        // No bulletin selected
        if (comparisonIndex < 0) {
            return (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    backgroundColor: '#0f172a'
                }}>
                    <div style={{ textAlign: 'center', padding: '32px' }}>
                        <div style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.5 }}>📊</div>
                        <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px', color: '#e2e8f0' }}>
                            Select a Document
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '300px' }}>
                            Upload two JSONL files and select a document from the sidebar to compare LLM outputs.
                        </p>
                    </div>
                </div>
            );
        }

        // Missing data for one or both LLMs
        if (!currentLlmABulletin || !currentLlmBBulletin) {
            return (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    backgroundColor: '#0f172a'
                }}>
                    <div style={{ textAlign: 'center', padding: '32px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: '#fbbf24' }}>
                            Data Mismatch
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                            {!currentLlmABulletin && `No bulletin at index ${comparisonIndex} in ${llmAName}`}
                            {!currentLlmABulletin && !currentLlmBBulletin && ' and '}
                            {!currentLlmBBulletin && `No bulletin at index ${comparisonIndex} in ${llmBName}`}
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
                {/* Header with Stats */}
                <div style={{
                    padding: '16px',
                    borderBottom: '1px solid #334155',
                    flexShrink: 0
                }}>
                    <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9' }}>
                            📊 Comparison: Document #{comparisonIndex + 1}
                        </h2>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                            {currentLlmABulletin.bulletin_topic}
                        </span>
                    </div>
                    {stats && (
                        <ComparisonStats stats={stats} llmAName={llmAName} llmBName={llmBName} />
                    )}
                </div>

                {/* Tab Navigation */}
                <div style={{
                    display: 'flex',
                    borderBottom: '1px solid #334155',
                    backgroundColor: '#0f172a',
                    flexShrink: 0
                }}>
                    <button
                        onClick={() => setActiveTab('entities')}
                        style={{
                            flex: 1,
                            padding: '12px 16px',
                            fontSize: '13px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: activeTab === 'entities' ? '#1e293b' : 'transparent',
                            color: activeTab === 'entities' ? '#f8fafc' : '#94a3b8',
                            borderBottom: activeTab === 'entities' ? '2px solid #6366f1' : '2px solid transparent'
                        }}
                    >
                        <Users size={16} />
                        Entities
                        {stats && (
                            <span style={{
                                fontSize: '10px',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                backgroundColor: '#22c55e30',
                                color: '#4ade80'
                            }}>
                                {(stats.entitySimilarity * 100).toFixed(0)}% match
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('relations')}
                        style={{
                            flex: 1,
                            padding: '12px 16px',
                            fontSize: '13px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: activeTab === 'relations' ? '#1e293b' : 'transparent',
                            color: activeTab === 'relations' ? '#f8fafc' : '#94a3b8',
                            borderBottom: activeTab === 'relations' ? '2px solid #6366f1' : '2px solid transparent'
                        }}
                    >
                        <Link2 size={16} />
                        Relations
                        {stats && (
                            <span style={{
                                fontSize: '10px',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                backgroundColor: '#22c55e30',
                                color: '#4ade80'
                            }}>
                                {(stats.relationSimilarity * 100).toFixed(0)}% match
                            </span>
                        )}
                    </button>
                </div>

                {/* Legend */}
                <div style={{
                    borderBottom: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    flexShrink: 0
                }}>
                    {activeTab === 'entities' ? <EntityLegend /> : <RelationLegend />}
                </div>

                {/* Content Area */}
                <div style={{ flex: 1, overflow: 'hidden', padding: '16px' }}>
                    {activeTab === 'entities' && (
                        <EntityComparisonPanel
                            bulletinA={currentLlmABulletin}
                            bulletinB={currentLlmBBulletin}
                            llmAName={llmAName}
                            llmBName={llmBName}
                        />
                    )}
                    {activeTab === 'relations' && (
                        <RelationComparisonPanel
                            bulletinA={currentLlmABulletin}
                            bulletinB={currentLlmBBulletin}
                            llmAName={llmAName}
                            llmBName={llmBName}
                        />
                    )}
                </div>
            </div>
        );
    };

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            {/* Debug Overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: '#0f0',
                padding: '8px',
                fontSize: '10px',
                zIndex: 9999,
                pointerEvents: 'none',
                maxWidth: '300px',
                maxHeight: '200px',
                overflow: 'auto'
            }}>
                <pre>
                    Index: {comparisonIndex}{'\n'}
                    Loading: {isLoading ? 'YES' : 'NO'}{'\n'}
                    Has A: {currentLlmABulletin ? 'YES' : 'NO'}{'\n'}
                    Has B: {currentLlmBBulletin ? 'YES' : 'NO'}{'\n'}
                    Stats: {stats ? 'YES' : 'NO'}{'\n'}
                    Logs:{'\n'}
                    {useStore.getState().logs.slice(-5).join('\n')}
                </pre>
            </div>
            {content()}
        </div>
    );
};
