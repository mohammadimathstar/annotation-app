import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { TextView } from './TextView';
import { DiffEditor } from '@monaco-editor/react';

interface MainViewProps {
    onAddEntity?: (initialName: string) => void;
}

type ViewTab = 'ocr' | 'denoised' | 'diff';

export const MainView: React.FC<MainViewProps> = ({ onAddEntity }) => {
    const { currentBulletin } = useStore();
    const [activeTab, setActiveTab] = useState<ViewTab>('ocr');
    const [diffMode, setDiffMode] = useState<'split' | 'original' | 'modified'>('split');
    const diffEditorRef = useRef<HTMLDivElement>(null);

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

    if (!currentBulletin) return null;

    const tabs = [
        { id: 'ocr' as ViewTab, label: '📄 Original OCR' },
        { id: 'denoised' as ViewTab, label: '✨ Denoised' },
        { id: 'diff' as ViewTab, label: '🔍 Diff View' }
    ];

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%',
            backgroundColor: '#0f172a',
            position: 'relative'
        }}>
            {/* Summary Header - ~60px */}
            <div style={{
                backgroundColor: '#1e293b',
                borderBottom: '1px solid #334155',
                padding: '8px 16px'
            }}>
                <div style={{ color: '#94a3b8', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    📋 Summary
                </div>
                <div style={{ color: '#ffffff', fontSize: '13px', lineHeight: 1.4, maxHeight: '40px', overflow: 'hidden' }}>
                    {currentBulletin.bulletin_summary || currentBulletin.bulletin_topic || "No summary available"}
                </div>
            </div>

            {/* Tab Bar - ~45px */}
            <div style={{
                display: 'flex',
                gap: '4px',
                padding: '8px 16px',
                backgroundColor: '#1e293b',
                borderBottom: '1px solid #334155',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '6px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 500,
                                transition: 'all 0.2s',
                                backgroundColor: activeTab === tab.id ? '#3b82f6' : '#334155',
                                color: activeTab === tab.id ? '#ffffff' : '#94a3b8'
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {activeTab === 'diff' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', color: '#94a3b8' }}>View:</span>
                        <select
                            value={diffMode}
                            onChange={(e) => setDiffMode(e.target.value as 'split' | 'original' | 'modified')}
                            style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                border: '1px solid #475569',
                                backgroundColor: '#1e293b',
                                color: '#cbd5e1',
                                fontSize: '12px',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="split">Split</option>
                            <option value="original">Original Only</option>
                            <option value="modified">Denoised Only</option>
                        </select>
                    </div>
                )}
            </div>

            {/* Content Area - use calc to subtract header heights */}
            <div style={{
                height: 'calc(100% - 115px)',
                width: '100%',
                overflow: 'hidden'
            }}>
                {activeTab === 'ocr' && (
                    <TextView
                        title="📄 Original OCR Text"
                        text={currentBulletin.ocr_text || "No OCR text available"}
                        entities={allEntities}
                        fontClass="font-mono text-xs"
                        onAddEntity={onAddEntity}
                    />
                )}

                {activeTab === 'denoised' && (
                    <TextView
                        title="✨ Denoised Transcript"
                        text={currentBulletin.transcript || "No transcript available"}
                        entities={allEntities}
                        fontClass="text-sm"
                        onAddEntity={onAddEntity}
                    />
                )}

                {activeTab === 'diff' && (
                    <DiffEditor
                        original={currentBulletin.ocr_text || ""}
                        modified={currentBulletin.transcript || ""}
                        language="text"
                        theme="vs-dark"
                        height="100%"
                        options={{
                            readOnly: true,
                            minimap: { enabled: false },
                            wordWrap: 'wordWrapColumn',
                            wordWrapColumn: 60,
                            renderSideBySide: diffMode === 'split',
                            fontSize: 14,
                            lineHeight: 24,
                            lineNumbers: 'off',
                            scrollBeyondLastLine: false,
                            padding: { top: 16, bottom: 16 }
                        }}
                    />
                )}
            </div>
        </div>
    );
};
