import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { ConceptNode, KnowledgeMap } from '@/types/api';

type D3ZoomEvent = d3.D3ZoomEvent<SVGSVGElement, unknown>;
type D3DragEvent = d3.D3DragEvent<SVGGElement, D3Node, D3Node>;
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize2, Download } from 'lucide-react';

interface InteractiveKnowledgeMapVizProps {
  knowledgeMap: KnowledgeMap;
  onNodeClick?: (node: ConceptNode) => void;
}

interface D3Node extends d3.SimulationNodeDatum {
  id: string;
  node: ConceptNode;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  source: D3Node | string;
  target: D3Node | string;
}

const CATEGORY_COLORS: Record<string, string> = {
  element: '#3498db',
  quality: '#e74c3c',
  system: '#2ecc71',
  concept: '#f39c12',
  custom: '#9b59b6',
};

export function InteractiveKnowledgeMapViz({ knowledgeMap, onNodeClick }: InteractiveKnowledgeMapVizProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  
  useEffect(() => {
    if (!svgRef.current || !knowledgeMap) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const nodes: D3Node[] = knowledgeMap.nodes.map(node => ({
      id: node.id,
      node,
    }));

    const links: D3Link[] = [];
    knowledgeMap.nodes.forEach(node => {
      node.relatedNodeIds.forEach(targetId => {
        if (knowledgeMap.nodes.find(n => n.id === targetId)) {
          links.push({
            source: node.id,
            target: targetId,
          });
        }
      });
    });

    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoomLevel(event.transform.k);
      });

    svg.call(zoom);

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink<D3Node, D3Link>(links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 2);

    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .call(d3.drag<SVGGElement, D3Node>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
      );

    node.append('circle')
      .attr('r', d => {
        const substanceCount = d.node.relatedSubstances.length;
        return 20 + Math.min(substanceCount * 2, 20);
      })
      .attr('fill', d => CATEGORY_COLORS[d.node.category] || '#95a5a6')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d.node);
        if (onNodeClick) onNodeClick(d.node);
      })
      .on('mouseover', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', function() {
            const currentRadius = parseFloat(d3.select(this).attr('r'));
            return currentRadius + 5;
          })
          .attr('stroke-width', 3);
      })
      .on('mouseout', function(event, d: D3Node) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', () => {
            const substanceCount = d.node.relatedSubstances.length;
            return 20 + Math.min(substanceCount * 2, 20);
          })
          .attr('stroke-width', 2);
      });

    node.append('text')
      .text(d => d.node.titleEn.length > 15 ? d.node.titleEn.substring(0, 12) + '...' : d.node.titleEn)
      .attr('text-anchor', 'middle')
      .attr('dy', -30)
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', '#333')
      .style('pointer-events', 'none')
      .style('user-select', 'none');

    node.append('text')
      .text(d => d.node.relatedSubstances.length > 0 ? `${d.node.relatedSubstances.length}` : '')
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('font-size', '10px')
      .attr('fill', '#fff')
      .style('pointer-events', 'none')
      .style('user-select', 'none');

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as D3Node).x!)
        .attr('y1', d => (d.source as D3Node).y!)
        .attr('x2', d => (d.target as D3Node).x!)
        .attr('y2', d => (d.target as D3Node).y!);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [knowledgeMap, onNodeClick]);

  const handleZoomIn = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().call(
      d3.zoom<SVGSVGElement, unknown>().scaleBy as any,
      1.3
    );
  };

  const handleZoomOut = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().call(
      d3.zoom<SVGSVGElement, unknown>().scaleBy as any,
      0.7
    );
  };

  const handleReset = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().call(
      d3.zoom<SVGSVGElement, unknown>().transform as any,
      d3.zoomIdentity
    );
  };

  const handleExport = () => {
    if (!svgRef.current) return;
    
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `knowledge-map-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Knowledge Map</CardTitle>
          <CardDescription>
            Explore conceptual relationships - drag nodes, zoom, and click to investigate
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <div className="absolute top-2 right-2 z-10 flex gap-1">
              <Button variant="outline" size="icon" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleReset}>
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleExport}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
            <div className="absolute top-2 left-2 z-10 bg-card/90 backdrop-blur-sm border rounded p-2">
              <div className="text-xs text-muted-foreground">
                Zoom: {(zoomLevel * 100).toFixed(0)}%
              </div>
            </div>
            <svg
              ref={svgRef}
              className="w-full border rounded-lg bg-background"
              style={{ height: '600px' }}
            />
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(CATEGORY_COLORS).map(([category, color]) => (
              <div key={category} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs capitalize">{category}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedNode && (
        <Card>
          <CardHeader>
            <CardTitle>{selectedNode.titleEn}</CardTitle>
            <CardDescription className="font-arabic" dir="rtl">
              {selectedNode.titleAr}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedNode.descriptionEn && (
              <p className="text-sm">{selectedNode.descriptionEn}</p>
            )}
            {selectedNode.descriptionAr && (
              <p className="text-sm font-arabic" dir="rtl">{selectedNode.descriptionAr}</p>
            )}
            
            <div>
              <div className="text-sm font-medium mb-2">Category</div>
              <Badge style={{ backgroundColor: CATEGORY_COLORS[selectedNode.category] }}>
                {selectedNode.category}
              </Badge>
            </div>

            {selectedNode.relatedTags.length > 0 && (
              <div>
                <div className="text-sm font-medium mb-2">Tags</div>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.relatedTags.map(tag => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.relatedSubstances.length > 0 && (
              <div>
                <div className="text-sm font-medium mb-2">
                  Related Substances ({selectedNode.relatedSubstances.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.relatedSubstances.slice(0, 10).map(substance => (
                    <Badge key={substance} variant="secondary" className="font-arabic">
                      {substance}
                    </Badge>
                  ))}
                  {selectedNode.relatedSubstances.length > 10 && (
                    <Badge variant="outline">
                      +{selectedNode.relatedSubstances.length - 10} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
