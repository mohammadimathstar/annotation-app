import type { BulletinExtraction, Entity, Relation } from '../types';

/**
 * Get all entities from a bulletin as a flat array
 */
export function getAllEntities(bulletin: BulletinExtraction): Entity[] {
    return [
        ...(bulletin.people || []),
        ...(bulletin.organizations || []),
        ...(bulletin.locations || []),
        ...(bulletin.publications || []),
        ...(bulletin.events || []),
        ...(bulletin.artifacts || [])
    ];
}

/**
 * Normalize entity name for comparison (lowercase, trim)
 */
export function normalizeEntityName(name: string | undefined | null): string {
    if (!name) return '';
    return name.toLowerCase().trim();
}

/**
 * Create a unique key for an entity based on name and type
 */
export function entityKey(entity: Entity): string {
    return `${normalizeEntityName(entity.name)}|${entity.entity_type}`;
}

/**
 * Create a unique key for a relation based on source/target names and type
 */
export function relationKey(relation: Relation, entitiesA: Entity[], entitiesB: Entity[]): string {
    const allEntities = [...entitiesA, ...entitiesB];
    const sourceName = allEntities.find(e => e.id === relation.source_id)?.name || relation.source_id;
    const targetName = allEntities.find(e => e.id === relation.target_id)?.name || relation.target_id;
    return `${normalizeEntityName(sourceName)}|${relation.relation_type}|${normalizeEntityName(targetName)}`;
}

export interface EntityComparisonResult {
    matchingA: Entity[];      // Entities in A that have matches in B
    matchingB: Entity[];      // Entities in B that have matches in A
    uniqueToA: Entity[];      // Entities only in A
    uniqueToB: Entity[];      // Entities only in B
    matchedPairs: Array<{ a: Entity; b: Entity }>; // Matched pairs
}

/**
 * Compare entities between two bulletins
 */
export function compareEntities(bulletinA: BulletinExtraction, bulletinB: BulletinExtraction): EntityComparisonResult {
    const entitiesA = getAllEntities(bulletinA);
    const entitiesB = getAllEntities(bulletinB);

    const keysA = new Map<string, Entity>();
    const keysB = new Map<string, Entity>();

    entitiesA.forEach(e => keysA.set(entityKey(e), e));
    entitiesB.forEach(e => keysB.set(entityKey(e), e));

    const matchingA: Entity[] = [];
    const matchingB: Entity[] = [];
    const uniqueToA: Entity[] = [];
    const uniqueToB: Entity[] = [];
    const matchedPairs: Array<{ a: Entity; b: Entity }> = [];

    // Find matches and unique in A
    for (const [key, entityA] of keysA) {
        const entityB = keysB.get(key);
        if (entityB) {
            matchingA.push(entityA);
            matchingB.push(entityB);
            matchedPairs.push({ a: entityA, b: entityB });
        } else {
            uniqueToA.push(entityA);
        }
    }

    // Find unique in B
    for (const [key, entityB] of keysB) {
        if (!keysA.has(key)) {
            uniqueToB.push(entityB);
        }
    }

    return { matchingA, matchingB, uniqueToA, uniqueToB, matchedPairs };
}

export interface RelationComparisonResult {
    matchingA: Relation[];
    matchingB: Relation[];
    uniqueToA: Relation[];
    uniqueToB: Relation[];
}

/**
 * Compare relations between two bulletins
 */
export function compareRelations(
    bulletinA: BulletinExtraction,
    bulletinB: BulletinExtraction
): RelationComparisonResult {
    const entitiesA = getAllEntities(bulletinA);
    const entitiesB = getAllEntities(bulletinB);
    const allEntities = [...entitiesA, ...entitiesB];

    const getRelKey = (rel: Relation) => {
        const sourceName = allEntities.find(e => e.id === rel.source_id)?.name || rel.source_id;
        const targetName = allEntities.find(e => e.id === rel.target_id)?.name || rel.target_id;
        return `${normalizeEntityName(sourceName)}|${rel.relation_type.toLowerCase()}|${normalizeEntityName(targetName)}`;
    };

    const keysA = new Map<string, Relation>();
    const keysB = new Map<string, Relation>();

    (bulletinA.relations || []).forEach(r => keysA.set(getRelKey(r), r));
    (bulletinB.relations || []).forEach(r => keysB.set(getRelKey(r), r));

    const matchingA: Relation[] = [];
    const matchingB: Relation[] = [];
    const uniqueToA: Relation[] = [];
    const uniqueToB: Relation[] = [];

    for (const [key, relA] of keysA) {
        const relB = keysB.get(key);
        if (relB) {
            matchingA.push(relA);
            matchingB.push(relB);
        } else {
            uniqueToA.push(relA);
        }
    }

    for (const [key, relB] of keysB) {
        if (!keysA.has(key)) {
            uniqueToB.push(relB);
        }
    }

    return { matchingA, matchingB, uniqueToA, uniqueToB };
}

/**
 * Calculate Jaccard similarity coefficient between two sets
 */
export function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);

    if (union.size === 0) return 1; // Both empty = identical
    return intersection.size / union.size;
}

export interface ComparisonStats {
    entitySimilarity: number;      // 0-1 Jaccard similarity for entities
    relationSimilarity: number;    // 0-1 Jaccard similarity for relations
    entityCountA: number;
    entityCountB: number;
    relationCountA: number;
    relationCountB: number;
    matchingEntities: number;
    matchingRelations: number;
    entityTypeBreakdown: {
        type: string;
        countA: number;
        countB: number;
    }[];
}

/**
 * Calculate comprehensive comparison statistics
 */
export function calculateComparisonStats(
    bulletinA: BulletinExtraction,
    bulletinB: BulletinExtraction
): ComparisonStats {
    const entitiesA = getAllEntities(bulletinA);
    const entitiesB = getAllEntities(bulletinB);

    const entityKeysA = new Set(entitiesA.map(entityKey));
    const entityKeysB = new Set(entitiesB.map(entityKey));

    // Relation comparison
    const allEntities = [...entitiesA, ...entitiesB];
    const getRelKey = (rel: Relation) => {
        const sourceName = allEntities.find(e => e.id === rel.source_id)?.name || rel.source_id;
        const targetName = allEntities.find(e => e.id === rel.target_id)?.name || rel.target_id;
        return `${normalizeEntityName(sourceName)}|${rel.relation_type.toLowerCase()}|${normalizeEntityName(targetName)}`;
    };

    const relKeysA = new Set((bulletinA.relations || []).map(getRelKey));
    const relKeysB = new Set((bulletinB.relations || []).map(getRelKey));

    // Entity type breakdown
    const entityTypes = ['person', 'organization', 'location', 'publication', 'event', 'artifact'];
    const entityTypeBreakdown = entityTypes.map(type => ({
        type,
        countA: entitiesA.filter(e => e.entity_type === type).length,
        countB: entitiesB.filter(e => e.entity_type === type).length
    })).filter(item => item.countA > 0 || item.countB > 0);

    // Calculate matching counts
    const matchingEntityKeys = new Set([...entityKeysA].filter(k => entityKeysB.has(k)));
    const matchingRelKeys = new Set([...relKeysA].filter(k => relKeysB.has(k)));

    return {
        entitySimilarity: jaccardSimilarity(entityKeysA, entityKeysB),
        relationSimilarity: jaccardSimilarity(relKeysA, relKeysB),
        entityCountA: entitiesA.length,
        entityCountB: entitiesB.length,
        relationCountA: bulletinA.relations?.length || 0,
        relationCountB: bulletinB.relations?.length || 0,
        matchingEntities: matchingEntityKeys.size,
        matchingRelations: matchingRelKeys.size,
        entityTypeBreakdown
    };
}
