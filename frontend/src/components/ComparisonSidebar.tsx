import React, { useState } from 'react';
import { useStore } from '../store';
import { FileText, Search, ChevronLeft, ChevronRight, Loader2, Upload } from 'lucide-react';

export const ComparisonSidebar: React.FC = () => {
    const {
        llmABulletins,
        llmBBulletins,
        llmAInfo,
        llmBInfo,
        comparisonIndex,
        selectComparisonBulletin,
        uploadComparisonFiles,
        isLoading
    } = useStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    // Use the maximum length for display (assuming both files have same bulletins for same documents)
    const maxLength = Math.max(llmABulletins.length, llmBBulletins.length);

    const bulletins = llmABulletins.map((b, i) => ({
        ...b,
        originalIndex: i,
        topicB: llmBBulletins[i]?.topic || 'N/A'
    }));

    const filteredBulletins = bulletins.filter(b =>
        (b.topic || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.summary || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [fileA, setFileA] = useState<File | null>(null);
    const [fileB, setFileB] = useState<File | null>(null);

    const handleUploadSubmit = async () => {
        if (!fileA || !fileB) {
            alert('Please select both files');
            return;
        }

        setIsUploading(true);
        try {
            // Log start of upload
            useStore.getState().addLog(`Sidebar: Starting upload for ${fileA.name} and ${fileB.name}`);

            await uploadComparisonFiles(fileA, fileB);

            useStore.getState().addLog('Sidebar: Upload completed successfully');

            setIsUploadModalOpen(false);
            setFileA(null);
            setFileB(null);
            alert(`Files uploaded successfully!\n\nLLM A: ${fileA.name}\nLLM B: ${fileB.name}`);
        } catch (err: any) {
            useStore.getState().addLog(`Sidebar: Upload failed - ${err.message}`);
            alert(`Upload failed: ${err.message}`);
        } finally {
            setIsUploading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isA: boolean) => {
        const file = e.target.files?.[0] || null;
        if (isA) setFileA(file);
        else setFileB(file);
    };

    const hasData = llmABulletins.length > 0 || llmBBulletins.length > 0;

    return (
        <div
            className="flex flex-col h-full"
            style={{
                width: '220px',
                background: 'linear-gradient(180deg, #0a0f1a 0%, #0d1320 100%)',
                borderRight: '1px solid var(--border-subtle)'
            }}
        >
            {/* Logo / Brand */}
            <div style={{ padding: '16px 16px 12px' }}>
                <div className="flex items-center gap-2">
                    <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)' }}
                    >
                        <FileText size={16} color="white" />
                    </div>
                    <div>
                        <h1 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                            LLM Compare
                        </h1>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                            Side-by-side Analysis
                        </p>
                    </div>
                </div>
            </div>

            {/* LLM Info */}
            {hasData && (
                <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        fontSize: '10px'
                    }}>
                        <div style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(59, 130, 246, 0.15)',
                            border: '1px solid rgba(59, 130, 246, 0.3)'
                        }}>
                            <div style={{ color: '#60a5fa', fontWeight: 600 }}>A: {llmAInfo?.name || 'LLM A'}</div>
                            <div style={{ color: '#94a3b8' }}>{llmAInfo?.count || 0} docs</div>
                        </div>
                        <div style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(168, 85, 247, 0.15)',
                            border: '1px solid rgba(168, 85, 247, 0.3)'
                        }}>
                            <div style={{ color: '#c084fc', fontWeight: 600 }}>B: {llmBInfo?.name || 'LLM B'}</div>
                            <div style={{ color: '#94a3b8' }}>{llmBInfo?.count || 0} docs</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Button */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    disabled={isUploading}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        color: 'white',
                        border: 'none',
                        cursor: isUploading ? 'wait' : 'pointer',
                        opacity: isUploading ? 0.7 : 1
                    }}
                >
                    <Upload size={14} />
                    {isUploading ? 'Uploading...' : 'Upload 2 JSONL Files'}
                </button>
            </div>

            {/* Search */}
            {hasData && (
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search topics..."
                            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm"
                            style={{
                                background: 'var(--bg-tertiary)',
                                border: '1px solid var(--border-default)',
                                color: 'var(--text-primary)',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Bulletin List */}
            <div className="flex-1 overflow-y-auto" style={{ padding: '8px' }}>
                {!hasData ? (
                    <div className="text-center py-8 px-4" style={{ color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>📁</div>
                        <p className="text-xs">Upload two JSONL files to compare LLM outputs</p>
                    </div>
                ) : isLoading && comparisonIndex < 0 ? (
                    <div className="flex items-center justify-center h-20">
                        <Loader2 className="animate-spin" size={20} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {filteredBulletins.map((bulletin) => (
                            <div
                                key={bulletin.originalIndex}
                                onClick={() => selectComparisonBulletin(bulletin.originalIndex)}
                                className="p-3 rounded-lg cursor-pointer transition-all"
                                style={{
                                    background: comparisonIndex === bulletin.originalIndex
                                        ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))'
                                        : 'transparent',
                                    border: comparisonIndex === bulletin.originalIndex
                                        ? '1px solid rgba(99, 102, 241, 0.3)'
                                        : '1px solid transparent',
                                }}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                                        #{bulletin.originalIndex + 1}
                                    </span>
                                </div>
                                <h3 className="text-sm font-medium line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                                    {bulletin.topic || "Untitled Document"}
                                </h3>
                                {bulletin.summary && (
                                    <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                                        {bulletin.summary}
                                    </p>
                                )}
                            </div>
                        ))}
                        {filteredBulletins.length === 0 && (
                            <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
                                No bulletins found
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation */}
            {hasData && (
                <div style={{ padding: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                    <div className="flex gap-2">
                        <button
                            onClick={() => comparisonIndex > 0 && selectComparisonBulletin(comparisonIndex - 1)}
                            disabled={comparisonIndex <= 0}
                            className="flex-1 px-3 py-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                            style={{
                                background: comparisonIndex <= 0 ? 'var(--bg-primary)' : 'var(--bg-tertiary)',
                                border: '1px solid var(--border-default)',
                                color: comparisonIndex <= 0 ? 'var(--text-faint)' : 'var(--text-secondary)',
                                cursor: comparisonIndex <= 0 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <ChevronLeft size={14} /> Prev
                        </button>
                        <button
                            onClick={() => comparisonIndex < maxLength - 1 && selectComparisonBulletin(comparisonIndex + 1)}
                            disabled={comparisonIndex >= maxLength - 1}
                            className="flex-1 px-3 py-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                            style={{
                                background: comparisonIndex >= maxLength - 1 ? 'var(--bg-primary)' : 'var(--bg-tertiary)',
                                border: '1px solid var(--border-default)',
                                color: comparisonIndex >= maxLength - 1 ? 'var(--text-faint)' : 'var(--text-secondary)',
                                cursor: comparisonIndex >= maxLength - 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Next <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: '#1e293b',
                        borderRadius: '12px',
                        padding: '24px',
                        width: '400px',
                        border: '1px solid #334155',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#f1f5f9', marginBottom: '16px' }}>
                            Upload Comparison Files
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>
                                    File A (LLM A)
                                </label>
                                <input
                                    type="file"
                                    accept=".jsonl"
                                    onChange={(e) => handleFileChange(e, true)}
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        borderRadius: '6px',
                                        backgroundColor: '#0f172a',
                                        border: '1px solid #334155',
                                        color: '#cbd5e1',
                                        fontSize: '12px'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>
                                    File B (LLM B)
                                </label>
                                <input
                                    type="file"
                                    accept=".jsonl"
                                    onChange={(e) => handleFileChange(e, false)}
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        borderRadius: '6px',
                                        backgroundColor: '#0f172a',
                                        border: '1px solid #334155',
                                        color: '#cbd5e1',
                                        fontSize: '12px'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <button
                                    onClick={() => setIsUploadModalOpen(false)}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        borderRadius: '8px',
                                        border: '1px solid #334155',
                                        backgroundColor: 'transparent',
                                        color: '#94a3b8',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: 500
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUploadSubmit}
                                    disabled={!fileA || !fileB || isUploading}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        backgroundColor: (!fileA || !fileB || isUploading) ? '#475569' : '#6366f1',
                                        color: 'white',
                                        cursor: (!fileA || !fileB || isUploading) ? 'not-allowed' : 'pointer',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {isUploading ? <Loader2 className="animate-spin" size={16} /> : 'Compare Files'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
