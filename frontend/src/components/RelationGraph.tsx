import React, { useMemo } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape from 'cytoscape';
import type { BulletinExtraction } from '../types';

interface RelationGraphProps {
    bulletin: BulletinExtraction;
}

export const RelationGraph: React.FC<RelationGraphProps> = ({ bulletin }) => {
    const elements = useMemo(() => {
        const nodes = [
            ...bulletin.people,
            ...bulletin.organizations,
            ...bulletin.locations,
            ...bulletin.publications,
            ...bulletin.events,
            ...bulletin.artifacts
        ].map(entity => ({
            data: {
                id: entity.id,
                label: entity.name,
                type: entity.entity_type
            }
        }));

        const edges = bulletin.relations.map((rel, idx) => ({
            data: {
                id: `rel-${idx}`,
                source: rel.source_id,
                target: rel.target_id,
                label: rel.relation_type
            }
        }));

        return [...nodes, ...edges];
    }, [bulletin]);

    const stylesheet: any[] = [
        {
            selector: 'node',
            style: {
                'label': 'data(label)',
                'text-valign': 'center',
                'text-halign': 'center',
                'font-size': '10px',
                'width': 'label',
                'height': 'label',
                'padding': '8px',
                'shape': 'round-rectangle',
                'text-wrap': 'wrap',
                'text-max-width': '100px',
                'border-width': 1,
            }
        },
        {
            selector: 'edge',
            style: {
                'width': 2,
                'line-color': '#475569',
                'target-arrow-color': '#475569',
                'target-arrow-shape': 'triangle',
                'curve-style': 'bezier',
                'label': 'data(label)',
                'font-size': '9px',
                'text-rotation': 'autorotate',
                'color': '#94a3b8',
                'text-background-opacity': 1,
                'text-background-color': '#1e293b',
                'text-background-padding': '3px'
            }
        },
        // Entity specific styles
        {
            selector: 'node[type="person"]',
            style: { 'background-color': '#bfdbfe', 'border-color': '#60a5fa', 'color': '#1e40af' }
        },
        {
            selector: 'node[type="organization"]',
            style: { 'background-color': '#e9d5ff', 'border-color': '#c084fc', 'color': '#6b21a8' }
        },
        {
            selector: 'node[type="location"]',
            style: { 'background-color': '#bbf7d0', 'border-color': '#4ade80', 'color': '#166534' }
        },
        {
            selector: 'node[type="publication"]',
            style: { 'background-color': '#fef08a', 'border-color': '#facc15', 'color': '#854d0e' }
        },
        {
            selector: 'node[type="event"]',
            style: { 'background-color': '#fecaca', 'border-color': '#f87171', 'color': '#991b1b' }
        },
        {
            selector: 'node[type="artifact"]',
            style: { 'background-color': '#c7d2fe', 'border-color': '#818cf8', 'color': '#3730a3' }
        }
    ];

    const cyRef = React.useRef<cytoscape.Core | null>(null);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const cy = cyRef.current;
        if (!cy || !containerRef.current) return;

        const resizeObserver = new ResizeObserver(() => {
            cy.resize();
            cy.fit(undefined, 30);
        });

        resizeObserver.observe(containerRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [elements, bulletin]);

    return (
        <div ref={containerRef} className="h-full w-full overflow-hidden" style={{ backgroundColor: '#0f172a' }}>
            <CytoscapeComponent
                elements={elements}
                style={{ width: '100%', height: '100%' }}
                stylesheet={stylesheet}
                layout={{
                    name: 'cose',
                    animate: false,
                    padding: 30,
                    componentSpacing: 60,
                    nodeRepulsion: () => 4096,
                }}
                cy={(cy: cytoscape.Core) => {
                    cyRef.current = cy;
                    cy.fit(undefined, 30);
                }}
            />
        </div>
    );
};
