import React, { useMemo, useState } from 'react';
import type { Entity } from '../types';
import { segmentText, ENTITY_COLORS, ENTITY_BORDER_COLORS } from '../utils/textUtils';
import clsx from 'clsx';
import { ContextMenu } from './ContextMenu';
import { Plus } from 'lucide-react';

interface TextViewProps {
    text: string;
    entities: Entity[];
    title: string;
    fontClass?: string;
    onAddEntity?: (initialName: string) => void;
}

export const TextView: React.FC<TextViewProps> = ({ text, entities, title, fontClass = "font-serif", onAddEntity }) => {
    const segments = useMemo(() => segmentText(text, entities), [text, entities]);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; selectedText: string } | null>(null);

    const handleContextMenu = (e: React.MouseEvent) => {
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim();

        if (selectedText && onAddEntity) {
            e.preventDefault();
            setContextMenu({
                x: e.clientX,
                y: e.clientY,
                selectedText
            });
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            backgroundColor: '#0f172a'
        }}>
            {/* Title bar - 35px fixed */}
            <div style={{
                backgroundColor: '#1e293b',
                padding: '8px 16px',
                borderBottom: '1px solid #334155',
                fontSize: '13px',
                fontWeight: 600,
                color: '#e2e8f0',
                height: '35px',
                flexShrink: 0
            }}>
                {title}
            </div>

            {/* Scrollable content - remaining height */}
            <div
                className={clsx(fontClass)}
                style={{
                    height: 'calc(100% - 35px)',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    overflowY: 'scroll',
                    overflowX: 'hidden',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap'
                }}
                onContextMenu={handleContextMenu}
            >
                {segments.map((segment, idx) => {
                    if (segment.isMatch && segment.entity) {
                        const colorClass = ENTITY_COLORS[segment.entity.entity_type] || 'bg-gray-200';
                        const borderClass = ENTITY_BORDER_COLORS[segment.entity.entity_type] || 'border-gray-400';

                        return (
                            <span
                                key={idx}
                                className={clsx(
                                    "px-1.5 py-0.5 rounded border-2 cursor-pointer transition-all mx-0.5 font-medium",
                                    colorClass,
                                    borderClass,
                                    "hover:opacity-80 hover:scale-105"
                                )}
                                title={`${segment.entity.entity_type}: ${segment.entity.name}`}
                            >
                                {segment.text}
                            </span>
                        );
                    }
                    return <span key={idx}>{segment.text}</span>;
                })}
            </div>

            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu(null)}
                    items={[
                        {
                            label: `Add "${contextMenu.selectedText.length > 20 ? contextMenu.selectedText.slice(0, 20) + '...' : contextMenu.selectedText}" as Entity`,
                            icon: <Plus size={14} />,
                            onClick: () => onAddEntity?.(contextMenu.selectedText)
                        }
                    ]}
                />
            )}
        </div>
    );
};
