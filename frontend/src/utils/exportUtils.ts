import type { BulletinExtraction } from '../types';

export const downloadJSONL = (bulletins: BulletinExtraction[]) => {
    const jsonlContent = bulletins.map(b => JSON.stringify(b)).join('\n');
    const blob = new Blob([jsonlContent], { type: 'application/x-jsonlines' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulletins_export.jsonl';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const downloadCSV = (bulletins: BulletinExtraction[]) => {
    // Flatten data for CSV. This is tricky for nested structures.
    // We'll create a CSV where each row is an entity or relation, with bulletin context.
    // Or maybe just export entities.
    // Let's do a simple export of entities for now.

    const headers = ['Bulletin Topic', 'Entity Type', 'Entity Name', 'Description', 'Text Span'];
    const rows: string[] = [headers.join(',')];

    bulletins.forEach(b => {
        const processEntity = (e: any, type: string) => {
            const row = [
                `"${b.bulletin_topic.replace(/"/g, '""')}"`,
                type,
                `"${e.name.replace(/"/g, '""')}"`,
                `"${(e.description || '').replace(/"/g, '""')}"`,
                `"${(e.text_span || '').replace(/"/g, '""')}"`
            ];
            rows.push(row.join(','));
        };

        b.people.forEach(e => processEntity(e, 'Person'));
        b.organizations.forEach(e => processEntity(e, 'Organization'));
        b.locations.forEach(e => processEntity(e, 'Location'));
        b.publications.forEach(e => processEntity(e, 'Publication'));
        b.events.forEach(e => processEntity(e, 'Event'));
        b.artifacts.forEach(e => processEntity(e, 'Artifact'));
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'entities_export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
