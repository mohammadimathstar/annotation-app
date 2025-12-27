import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Upload, Folder, Save, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';

export const TranscriptCheckView: React.FC = () => {
    const {
        transcriptCheckState,
        uploadScan,
        setTranscriptFolders,
        saveGroundTruth,
        updateGroundTruthLocal,
        setGroundTruthPath
    } = useStore();

    console.log('TranscriptCheckView rendering. State:', transcriptCheckState);

    if (!transcriptCheckState) {
        return <div style={{ padding: '20px', color: 'red' }}>Error: transcriptCheckState is undefined</div>;
    }

    const [folderA, setFolderA] = useState(transcriptCheckState.folderA);
    const [folderB, setFolderB] = useState(transcriptCheckState.folderB);

    useEffect(() => {
        setFolderA(transcriptCheckState.folderA);
        setFolderB(transcriptCheckState.folderB);
    }, [transcriptCheckState.folderA, transcriptCheckState.folderB]);

    const handleScanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            uploadScan(e.target.files[0]);
        }
    };

    const handleSetFolders = () => {
        setTranscriptFolders(folderA, folderB);
    };

    const handleSaveGroundTruth = () => {
        saveGroundTruth(transcriptCheckState.groundTruth);
    };

    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            setScale(s => Math.min(Math.max(0.5, s * delta), 5));
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const resetZoom = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    const copyFromA = () => {
        if (transcriptCheckState?.transcriptA?.content) {
            updateGroundTruthLocal(transcriptCheckState.transcriptA.content);
        }
    };

    const copyFromB = () => {
        if (transcriptCheckState?.transcriptB?.content) {
            updateGroundTruthLocal(transcriptCheckState.transcriptB.content);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0f172a', color: '#f8fafc' }}>
            {/* Header */}
            <div style={{
                padding: '16px',
                borderBottom: '1px solid #334155',
                display: 'flex',
                gap: '16px',
                alignItems: 'center',
                flexWrap: 'wrap'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        backgroundColor: '#3b82f6',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '14px'
                    }}>
                        <Upload size={16} />
                        Upload Scan
                        <input type="file" accept="image/*" onChange={handleScanUpload} style={{ display: 'none' }} />
                    </label>
                    {transcriptCheckState.scanFilename && (
                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                            {transcriptCheckState.scanFilename}
                        </span>
                    )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Folder size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Folder A Path (Absolute)"
                            value={folderA}
                            onChange={(e) => setFolderA(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 8px 8px 32px',
                                backgroundColor: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '4px',
                                color: '#f8fafc',
                                fontSize: '13px'
                            }}
                        />
                    </div>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Folder size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Folder B Path (Absolute)"
                            value={folderB}
                            onChange={(e) => setFolderB(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 8px 8px 32px',
                                backgroundColor: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '4px',
                                color: '#f8fafc',
                                fontSize: '13px'
                            }}
                        />
                    </div>
                    <button
                        onClick={handleSetFolders}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '6px',
                            color: '#f8fafc',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 600
                        }}
                    >
                        Load
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {transcriptCheckState.isLoading ? (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Loader2 className="animate-spin" size={40} color="#6366f1" />
                    </div>
                ) : (
                    <>
                        {/* Scan Panel */}
                        <div style={{ flex: 1, borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
                            <div style={{
                                padding: '8px 16px',
                                borderBottom: '1px solid #334155',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                backgroundColor: '#1e293b',
                                zIndex: 10
                            }}>
                                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ImageIcon size={16} /> Scan
                                </h3>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} style={{ padding: '4px 8px', background: '#334155', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer' }}>-</button>
                                    <span style={{ fontSize: '12px', display: 'flex', alignItems: 'center' }}>{Math.round(scale * 100)}%</span>
                                    <button onClick={() => setScale(s => Math.min(5, s + 0.2))} style={{ padding: '4px 8px', background: '#334155', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer' }}>+</button>
                                    <button onClick={resetZoom} style={{ padding: '4px 8px', background: '#334155', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer', fontSize: '12px' }}>Reset</button>
                                </div>
                            </div>

                            <div
                                style={{ flex: 1, overflow: 'hidden', position: 'relative', backgroundColor: '#000', cursor: isDragging ? 'grabbing' : 'grab' }}
                                onWheel={handleWheel}
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                            >
                                {transcriptCheckState.scanFilename ? (
                                    <div style={{
                                        width: '100%',
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                                        transformOrigin: 'center',
                                        transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                                    }}>
                                        <img
                                            src={`http://localhost:8000/api/scans/${transcriptCheckState.scanFilename}`}
                                            alt="Scan"
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', pointerEvents: 'none' }}
                                        />
                                    </div>
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                                        No scan uploaded
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Transcripts & Ground Truth */}
                        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <div style={{ flex: 1, display: 'flex', borderBottom: '1px solid #334155', overflow: 'hidden' }}>
                                {/* Transcript A */}
                                <div style={{ flex: 1, borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                    <div style={{ padding: '8px 16px', borderBottom: '1px solid #334155', backgroundColor: '#1e293b' }}>
                                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <FileText size={16} /> Transcript A
                                        </h3>
                                    </div>
                                    <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
                                        {transcriptCheckState.transcriptA ? (
                                            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '13px', color: '#cbd5e1', fontFamily: 'monospace', margin: 0 }}>
                                                {transcriptCheckState.transcriptA.content}
                                            </pre>
                                        ) : (
                                            <div style={{ color: '#475569', fontSize: '13px' }}>Not found</div>
                                        )}
                                    </div>
                                </div>

                                {/* Transcript B */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                    <div style={{ padding: '8px 16px', borderBottom: '1px solid #334155', backgroundColor: '#1e293b' }}>
                                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <FileText size={16} /> Transcript B
                                        </h3>
                                    </div>
                                    <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
                                        {transcriptCheckState.transcriptB ? (
                                            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '13px', color: '#cbd5e1', fontFamily: 'monospace', margin: 0 }}>
                                                {transcriptCheckState.transcriptB.content}
                                            </pre>
                                        ) : (
                                            <div style={{ color: '#475569', fontSize: '13px' }}>Not found</div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Ground Truth */}
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <div style={{
                                    padding: '8px 16px',
                                    borderBottom: '1px solid #334155',
                                    backgroundColor: '#1e293b',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FileText size={16} /> Ground Truth
                                    </h3>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            placeholder="Custom Save Path (Optional)"
                                            value={transcriptCheckState.groundTruthPath || ''}
                                            onChange={(e) => setGroundTruthPath(e.target.value)}
                                            style={{
                                                padding: '4px 8px',
                                                backgroundColor: '#1e293b',
                                                border: '1px solid #334155',
                                                borderRadius: '4px',
                                                color: '#f8fafc',
                                                fontSize: '11px',
                                                width: '180px'
                                            }}
                                        />
                                        <button
                                            onClick={copyFromA}
                                            disabled={!transcriptCheckState.transcriptA}
                                            style={{
                                                padding: '4px 8px',
                                                backgroundColor: '#334155',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '11px',
                                                opacity: !transcriptCheckState.transcriptA ? 0.5 : 1
                                            }}
                                        >
                                            Copy from A
                                        </button>
                                        <button
                                            onClick={copyFromB}
                                            disabled={!transcriptCheckState.transcriptB}
                                            style={{
                                                padding: '4px 8px',
                                                backgroundColor: '#334155',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '11px',
                                                opacity: !transcriptCheckState.transcriptB ? 0.5 : 1
                                            }}
                                        >
                                            Copy from B
                                        </button>
                                        <button
                                            onClick={handleSaveGroundTruth}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '4px 12px',
                                                backgroundColor: '#22c55e',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 600
                                            }}
                                        >
                                            <Save size={14} /> Save
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    value={transcriptCheckState.groundTruth}
                                    onChange={(e) => updateGroundTruthLocal(e.target.value)}
                                    style={{
                                        flex: 1,
                                        width: '100%',
                                        backgroundColor: '#0f172a',
                                        border: 'none',
                                        padding: '16px',
                                        color: '#f8fafc',
                                        fontFamily: 'monospace',
                                        fontSize: '13px',
                                        resize: 'none',
                                        outline: 'none'
                                    }}
                                    placeholder="Enter ground truth here..."
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
