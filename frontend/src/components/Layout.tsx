import React, { useState, useRef } from 'react';
import { Sidebar } from './Sidebar';
import { ComparisonSidebar } from './ComparisonSidebar';
import { ModeSelector } from './ModeSelector';
import { useStore } from '../store';
import { Save, Download, FileJson, FileSpreadsheet, Upload, Moon, Sun } from 'lucide-react';
import { downloadJSONL, downloadCSV } from '../utils/exportUtils';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { saveBulletins, currentBulletin, fetchBulletins, theme, toggleTheme, isComparisonMode } = useStore();
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExportJSONL = () => {
        if (currentBulletin) {
            downloadJSONL([currentBulletin]);
        } else {
            alert("No bulletin selected.");
        }
        setIsExportMenuOpen(false);
    };

    const handleExportCSV = () => {
        if (currentBulletin) {
            downloadCSV([currentBulletin]);
        } else {
            alert("No bulletin selected.");
        }
        setIsExportMenuOpen(false);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith('.jsonl')) {
            alert('Please select a .jsonl file');
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('http://localhost:8000/api/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || 'Upload failed');
            }

            let message = `Uploaded successfully! ${result.count} bulletins loaded.`;
            if (result.warnings) {
                message += `\n\nNote: ${result.warnings}`;
            }
            alert(message);

            // Refresh the bulletins list
            await fetchBulletins();
        } catch (error: any) {
            console.error('Upload error:', error);
            alert(`Upload failed: ${error.message || 'Please check the file format.'}`);
        } finally {
            setIsUploading(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#020617' }}>
            {isComparisonMode ? <ComparisonSidebar /> : <Sidebar />}
            <div className="flex-1 flex flex-col min-w-0">
                <header
                    className="h-14 flex items-center justify-between px-4 flex-shrink-0"
                    style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #1e293b' }}
                >
                    <div className="flex items-center gap-4">
                        <h1 className="text-base font-bold" style={{ color: '#f1f5f9' }}>
                            📝 Annotation Tool
                        </h1>
                        <ModeSelector />
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Upload Button */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".jsonl"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <button
                            onClick={handleUploadClick}
                            disabled={isUploading}
                            className="flex items-center px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                            style={{
                                backgroundColor: '#059669',
                                color: 'white',
                                opacity: isUploading ? 0.7 : 1
                            }}
                        >
                            <Upload size={14} className="mr-1.5" />
                            {isUploading ? 'Uploading...' : 'Upload JSONL'}
                        </button>

                        {/* Export Menu */}
                        <div className="relative">
                            <button
                                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                                className="flex items-center px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                                style={{
                                    backgroundColor: '#1e293b',
                                    color: '#cbd5e1',
                                    border: '1px solid #334155'
                                }}
                            >
                                <Download size={14} className="mr-1.5" />
                                Export
                            </button>
                            {isExportMenuOpen && (
                                <div
                                    className="absolute right-0 mt-2 w-40 rounded-lg shadow-xl py-1 z-50"
                                    style={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                                >
                                    <button
                                        onClick={handleExportJSONL}
                                        className="flex items-center w-full px-3 py-2 text-sm transition-colors"
                                        style={{ color: '#cbd5e1' }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <FileJson size={14} className="mr-2" />
                                        JSONL
                                    </button>
                                    <button
                                        onClick={handleExportCSV}
                                        className="flex items-center w-full px-3 py-2 text-sm transition-colors"
                                        style={{ color: '#cbd5e1' }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <FileSpreadsheet size={14} className="mr-2" />
                                        CSV
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="flex items-center px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                            style={{
                                backgroundColor: '#1e293b',
                                color: '#cbd5e1',
                                border: '1px solid #334155'
                            }}
                            title="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={14} className="mr-1.5" /> : <Moon size={14} className="mr-1.5" />}
                            {theme === 'dark' ? 'Light' : 'Dark'}
                        </button>

                        {/* Save Button */}
                        <button
                            onClick={() => saveBulletins()}
                            className="flex items-center px-3 py-1.5 text-sm font-medium text-white rounded-lg transition-colors"
                            style={{ backgroundColor: '#4f46e5' }}
                        >
                            <Save size={14} className="mr-1.5" />
                            Save
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-hidden relative">
                    {children}
                </main>
            </div>
        </div>
    );
};
