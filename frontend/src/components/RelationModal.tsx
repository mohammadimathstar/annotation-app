import React, { useState, useEffect } from 'react';
import type { Relation, Entity } from '../types';
import { X } from 'lucide-react';

interface RelationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (relation: Relation) => void;
    initialRelation?: Partial<Relation>;
    allEntities: Entity[];
    mode: 'create' | 'edit';
}

export const RelationModal: React.FC<RelationModalProps> = ({ isOpen, onClose, onSave, initialRelation, allEntities, mode }) => {
    const [relation, setRelation] = useState<Partial<Relation>>({});

    useEffect(() => {
        if (isOpen) {
            setRelation(initialRelation || { relation_type: 'interacts_with', certainty: 1.0 });
        }
    }, [isOpen, initialRelation]);

    if (!isOpen) return null;

    const handleChange = (field: keyof Relation, value: any) => {
        setRelation(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!relation.source_id || !relation.target_id || !relation.relation_type) {
            alert('Source, Target, and Type are required');
            return;
        }

        // Ensure we pass a valid Relation object
        const finalRelation = {
            ...relation,
            certainty: relation.certainty || 1.0
        } as Relation;

        onSave(finalRelation);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        {mode === 'create' ? 'Add New Relation' : 'Edit Relation'}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Source Entity</label>
                        <select
                            value={relation.source_id || ''}
                            onChange={(e) => handleChange('source_id', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select Source...</option>
                            {allEntities.map(e => (
                                <option key={e.id} value={e.id}>{e.name} ({e.entity_type})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Target Entity</label>
                        <select
                            value={relation.target_id || ''}
                            onChange={(e) => handleChange('target_id', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select Target...</option>
                            {allEntities.map(e => (
                                <option key={e.id} value={e.id}>{e.name} ({e.entity_type})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Relation Type</label>
                        <input
                            type="text"
                            value={relation.relation_type || ''}
                            onChange={(e) => handleChange('relation_type', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. member_of, located_in"
                            list="relation-types"
                        />
                        <datalist id="relation-types">
                            <option value="member_of" />
                            <option value="located_in" />
                            <option value="participant_in" />
                            <option value="author_of" />
                            <option value="associated_with" />
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Certainty</label>
                        <select
                            value={relation.certainty || 1.0}
                            onChange={(e) => handleChange('certainty', parseFloat(e.target.value))}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value={1.0}>High (1.0)</option>
                            <option value={0.7}>Medium (0.7)</option>
                            <option value={0.4}>Low (0.4)</option>
                        </select>
                    </div>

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
