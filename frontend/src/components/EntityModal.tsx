import React, { useState, useEffect } from 'react';
import type { Entity } from '../types';
import { X } from 'lucide-react';

interface EntityModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entity: Entity) => void;
    initialEntity?: Partial<Entity>;
    mode: 'create' | 'edit';
}

export const EntityModal: React.FC<EntityModalProps> = ({ isOpen, onClose, onSave, initialEntity, mode }) => {
    const [entity, setEntity] = useState<Partial<Entity>>({});

    useEffect(() => {
        if (isOpen) {
            setEntity(initialEntity || { entity_type: 'person' });
        }
    }, [isOpen, initialEntity]);

    if (!isOpen) return null;

    const handleChange = (field: keyof Entity, value: any) => {
        setEntity(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation - only name and type are required
        if (!entity.name || !entity.entity_type) {
            alert('Name and Type are required');
            return;
        }
        // Auto-fill text_span from name if empty
        const textSpan = entity.text_span || entity.name;
        // Generate ID if missing
        const finalEntity = {
            ...entity,
            text_span: textSpan,
            id: entity.id || `${entity.entity_type}:${Date.now()}`
        } as Entity;

        console.log('EntityModal submitting:', finalEntity);
        onSave(finalEntity);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        {mode === 'create' ? 'Add New Entity' : 'Edit Entity'}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Entity Type <span className="text-red-500">*</span></label>
                        <select
                            value={entity.entity_type || 'person'}
                            onChange={(e) => handleChange('entity_type', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="person">Person</option>
                            <option value="organization">Organization</option>
                            <option value="location">Location</option>
                            <option value="publication">Publication</option>
                            <option value="event">Event</option>
                            <option value="artifact">Artifact</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            type="text"
                            value={entity.name || ''}
                            onChange={(e) => handleChange('name', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Entity Name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Text Span (Exact Match)</label>
                        <input
                            type="text"
                            value={entity.text_span || ''}
                            onChange={(e) => handleChange('text_span', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                            placeholder="Exact text from transcript"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            value={entity.description || ''}
                            onChange={(e) => handleChange('description', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            rows={3}
                            placeholder="Short description"
                        />
                    </div>

                    {/* Dynamic fields based on type could go here, keeping it simple for now */}

                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
