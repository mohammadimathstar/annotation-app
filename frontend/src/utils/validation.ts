import type { BulletinExtraction } from '../types';

export interface ValidationError {
    type: 'error' | 'warning';
    message: string;
    entityId?: string;
    relationIndex?: number;
}

export const validateBulletin = (bulletin: BulletinExtraction): ValidationError[] => {
    const errors: ValidationError[] = [];
    const entityIds = new Set<string>();

    // Collect all entity IDs
    const allEntities = [
        ...bulletin.people,
        ...bulletin.organizations,
        ...bulletin.locations,
        ...bulletin.publications,
        ...bulletin.events,
        ...bulletin.artifacts
    ];

    allEntities.forEach(e => {
        if (!e.id) {
            errors.push({ type: 'error', message: `Entity of type ${e.entity_type} is missing an ID` });
        } else {
            if (entityIds.has(e.id)) {
                errors.push({ type: 'error', message: `Duplicate entity ID: ${e.id}`, entityId: e.id });
            }
            entityIds.add(e.id);
        }

        if (!e.name) {
            errors.push({ type: 'warning', message: `Entity ${e.id || 'unknown'} is missing a name`, entityId: e.id });
        }

        // Check text span format (simple check)
        if (e.text_span) {
            const parts = e.text_span.split(':');
            if (parts.length !== 2) {
                // It might be just the text, or "start:end". The schema says "text_span" is string.
                // If it's expected to be "start:end", we check that. 
                // But looking at previous code, text_span seems to be the actual text snippet or a range.
                // In schemas_guard.py: text_span: str
                // In textUtils.ts, we use it to highlight. 
                // Let's assume for now it should be non-empty.
            }
        } else {
            errors.push({ type: 'warning', message: `Entity ${e.name || e.id} is missing text_span`, entityId: e.id });
        }
    });

    // Check relations
    bulletin.relations.forEach((rel, index) => {
        if (!rel.source_id) {
            errors.push({ type: 'error', message: `Relation at index ${index} missing source_id`, relationIndex: index });
        } else if (!entityIds.has(rel.source_id)) {
            errors.push({ type: 'error', message: `Relation source ID ${rel.source_id} not found in entities`, relationIndex: index });
        }

        if (!rel.target_id) {
            errors.push({ type: 'error', message: `Relation at index ${index} missing target_id`, relationIndex: index });
        } else if (!entityIds.has(rel.target_id)) {
            errors.push({ type: 'error', message: `Relation target ID ${rel.target_id} not found in entities`, relationIndex: index });
        }

        if (!rel.relation_type) {
            errors.push({ type: 'warning', message: `Relation at index ${index} missing type`, relationIndex: index });
        }
    });

    return errors;
};
