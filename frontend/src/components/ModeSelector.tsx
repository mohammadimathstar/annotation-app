import React from 'react';
import { useStore } from '../store';
import { Eye, GitCompare } from 'lucide-react';

export const ModeSelector: React.FC = () => {
    const { isComparisonMode, setComparisonMode, isTranscriptCheckMode, setTranscriptCheckMode } = useStore();

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px',
            borderRadius: '8px',
            backgroundColor: '#1e293b',
            border: '1px solid #334155'
        }}>
            <button
                onClick={() => setComparisonMode(false)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backgroundColor: !isComparisonMode ? '#6366f1' : 'transparent',
                    color: !isComparisonMode ? 'white' : '#94a3b8'
                }}
            >
                <Eye size={14} />
                Single LLM
            </button>
            <button
                onClick={() => setComparisonMode(true)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backgroundColor: isComparisonMode ? '#6366f1' : 'transparent',
                    color: isComparisonMode ? 'white' : '#94a3b8'
                }}
            >
                <GitCompare size={14} />
                Compare LLMs
            </button>
            <button
                onClick={() => setTranscriptCheckMode(true)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backgroundColor: isTranscriptCheckMode ? '#6366f1' : 'transparent',
                    color: isTranscriptCheckMode ? 'white' : '#94a3b8'
                }}
            >
                <Eye size={14} />
                Transcript Check
            </button>
        </div>
    );
};
