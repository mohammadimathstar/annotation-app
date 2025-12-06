import type { Entity } from '../types';

// Colors matching the graph entity colors
export const ENTITY_COLORS: Record<string, string> = {
    person: 'bg-blue-200 text-blue-900',        // Light blue background, dark blue text
    organization: 'bg-purple-200 text-purple-900', // Light purple background
    location: 'bg-green-200 text-green-900',    // Light green background
    publication: 'bg-yellow-200 text-yellow-900', // Light yellow background
    event: 'bg-red-200 text-red-900',           // Light red background
    artifact: 'bg-indigo-200 text-indigo-900',  // Light indigo background
};

export const ENTITY_BORDER_COLORS: Record<string, string> = {
    person: 'border-blue-400',
    organization: 'border-purple-400',
    location: 'border-green-400',
    publication: 'border-yellow-400',
    event: 'border-red-400',
    artifact: 'border-indigo-400',
};


export interface TextSegment {
    text: string;
    entity?: Entity;
    isMatch?: boolean;
}

export function segmentText(text: string, entities: Entity[]): TextSegment[] {
    if (!text) return [];

    // We need to find all occurrences of all entities.
    // Since we don't have exact indices, we'll search for them.
    // To handle overlaps, we'll prioritize longer spans or just take the first one found?
    // A simple approach: 
    // 1. Find all matches for all entities.
    // 2. Sort matches by start index.
    // 3. Resolve overlaps (first come first served, or longest wins).

    interface Match {
        start: number;
        end: number;
        entity: Entity;
    }

    let matches: Match[] = [];

    entities.forEach(entity => {
        if (!entity.text_span) return;

        // Escape regex special characters
        const escapedSpan = entity.text_span.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedSpan, 'g');

        let match;
        while ((match = regex.exec(text)) !== null) {
            matches.push({
                start: match.index,
                end: match.index + entity.text_span.length,
                entity
            });
        }
    });

    // Sort by start index, then by length (descending) to prefer longer matches
    matches.sort((a, b) => {
        if (a.start !== b.start) return a.start - b.start;
        return (b.end - b.start) - (a.end - a.start);
    });

    // Filter overlaps
    const nonOverlappingMatches: Match[] = [];
    let lastEnd = 0;

    for (const match of matches) {
        if (match.start >= lastEnd) {
            nonOverlappingMatches.push(match);
            lastEnd = match.end;
        }
    }

    // Build segments
    const segments: TextSegment[] = [];
    let currentIndex = 0;

    for (const match of nonOverlappingMatches) {
        // Add text before match
        if (match.start > currentIndex) {
            segments.push({
                text: text.slice(currentIndex, match.start)
            });
        }

        // Add match
        segments.push({
            text: text.slice(match.start, match.end),
            entity: match.entity,
            isMatch: true
        });

        currentIndex = match.end;
    }

    // Add remaining text
    if (currentIndex < text.length) {
        segments.push({
            text: text.slice(currentIndex)
        });
    }

    return segments;
}
