import React, { useState } from 'react';
import { useStore } from '../store';
import { FileText, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

export const Sidebar: React.FC = () => {
    const { bulletins, currentIndex, selectBulletin, isLoading } = useStore();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredBulletins = bulletins
        .map((b, i) => ({ ...b, originalIndex: i }))
        .filter(b =>
            (b.topic || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (b.summary || '').toLowerCase().includes(searchQuery.toLowerCase())
        );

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
                        style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                    >
                        <FileText size={16} color="white" />
                    </div>
                    <div>
                        <h1 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                            Annotator
                        </h1>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                            Document Analysis
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div className="flex items-center justify-between">
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Documents
                    </span>
                    <span
                        className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: 'var(--accent-primary)', color: 'white' }}
                    >
                        {bulletins.length}
                    </span>
                </div>
            </div>

            {/* Search */}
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

            {/* Bulletin List */}
            <div className="flex-1 overflow-y-auto" style={{ padding: '8px' }}>
                {isLoading ? (
                    <div className="flex items-center justify-center h-20">
                        <Loader2 className="animate-spin" size={20} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {filteredBulletins.map((bulletin) => (
                            <div
                                key={bulletin.originalIndex}
                                onClick={() => selectBulletin(bulletin.originalIndex)}
                                className="p-3 rounded-lg cursor-pointer transition-all"
                                style={{
                                    background: currentIndex === bulletin.originalIndex
                                        ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15))'
                                        : 'transparent',
                                    border: currentIndex === bulletin.originalIndex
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
            <div style={{ padding: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <div className="flex gap-2">
                    <button
                        onClick={() => currentIndex > 0 && selectBulletin(currentIndex - 1)}
                        disabled={currentIndex <= 0}
                        className="flex-1 px-3 py-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                        style={{
                            background: currentIndex <= 0 ? 'var(--bg-primary)' : 'var(--bg-tertiary)',
                            border: '1px solid var(--border-default)',
                            color: currentIndex <= 0 ? 'var(--text-faint)' : 'var(--text-secondary)',
                            cursor: currentIndex <= 0 ? 'not-allowed' : 'pointer'
                        }}
                    >
                        <ChevronLeft size={14} /> Previous
                    </button>
                    <button
                        onClick={() => currentIndex < bulletins.length - 1 && selectBulletin(currentIndex + 1)}
                        disabled={currentIndex >= bulletins.length - 1}
                        className="flex-1 px-3 py-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                        style={{
                            background: currentIndex >= bulletins.length - 1 ? 'var(--bg-primary)' : 'var(--bg-tertiary)',
                            border: '1px solid var(--border-default)',
                            color: currentIndex >= bulletins.length - 1 ? 'var(--text-faint)' : 'var(--text-secondary)',
                            cursor: currentIndex >= bulletins.length - 1 ? 'not-allowed' : 'pointer'
                        }}
                    >
                        Next <ChevronRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};
