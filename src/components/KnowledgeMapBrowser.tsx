import { useState } from 'react';
import type { ConceptNode, AnalysisRecord, LetterSystem } from '@/types/api';
import { useKnowledgeMaps } from '@/hooks/useKnowledgeMaps';
import { searchNodes, getNodesByCategory } from '@/lib/knowledgeMaps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Network, Flame, Droplet, Wind, Mountain, ThermometerSun, Snowflake, CloudRain, Sun, Lightbulb, BookText } from 'lucide-react';

interface KnowledgeMapBrowserProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
}

const CATEGORY_ICONS = {
  element: Network,
  quality: ThermometerSun,
  system: BookText,
  concept: Lightbulb,
  custom: Network
};

const ELEMENT_ICONS: Record<string, React.ElementType> = {
  'Fire': Flame,
  'Water': Droplet,
  'Air': Wind,
  'Earth': Mountain
};

const QUALITY_ICONS: Record<string, React.ElementType> = {
  'hot': ThermometerSun,
  'cold': Snowflake,
  'moist': CloudRain,
  'dry': Sun
};

export function KnowledgeMapBrowser({ records, letterSystems }: KnowledgeMapBrowserProps) {
  const { activeMap } = useKnowledgeMaps(records);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);

  if (!activeMap) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Network className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No knowledge map available</p>
        </CardContent>
      </Card>
    );
  }

  const searchResults = searchQuery ? searchNodes(activeMap, searchQuery) : [];
  const elements = getNodesByCategory(activeMap, 'element');
  const qualities = getNodesByCategory(activeMap, 'quality');
  const systems = getNodesByCategory(activeMap, 'system');
  const concepts = getNodesByCategory(activeMap, 'concept');

  const renderNode = (node: ConceptNode) => {
    const CategoryIcon = CATEGORY_ICONS[node.category];
    let SpecificIcon: React.ElementType | null = null;
    
    if (node.category === 'element' && node.metadata?.element) {
      SpecificIcon = ELEMENT_ICONS[node.metadata.element];
    } else if (node.category === 'quality') {
      const qualityKey = node.relatedTags.find(tag => ['hot', 'cold', 'moist', 'dry'].includes(tag));
      if (qualityKey) {
        SpecificIcon = QUALITY_ICONS[qualityKey];
      }
    }

    const Icon = SpecificIcon || CategoryIcon;

    return (
      <Card
        key={node.id}
        className={`cursor-pointer transition-all hover:shadow-md ${
          selectedNode?.id === node.id ? 'ring-2 ring-primary' : ''
        }`}
        onClick={() => setSelectedNode(node)}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium">{node.titleEn}</h4>
              <p className="text-sm text-muted-foreground font-arabic" dir="rtl">
                {node.titleAr}
              </p>
              {node.descriptionEn && (
                <p className="text-xs text-muted-foreground mt-1">{node.descriptionEn}</p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  {node.category}
                </Badge>
                {node.relatedSubstances.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {node.relatedSubstances.length} substances
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Knowledge Map
          </CardTitle>
          <CardDescription>Explore concepts and their relationships</CardDescription>
          <Input
            placeholder="Search concepts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mt-2"
          />
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            {searchQuery && searchResults.length > 0 ? (
              <div className="space-y-2">
                <h4 className="text-sm font-medium mb-2">Search Results</h4>
                {searchResults.map(renderNode)}
              </div>
            ) : searchQuery ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No concepts found matching "{searchQuery}"
              </p>
            ) : (
              <Tabs defaultValue="elements" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="elements">Elements</TabsTrigger>
                  <TabsTrigger value="qualities">Qualities</TabsTrigger>
                  <TabsTrigger value="concepts">Concepts</TabsTrigger>
                  <TabsTrigger value="systems">Systems</TabsTrigger>
                </TabsList>
                
                <TabsContent value="elements" className="space-y-2 mt-4">
                  {elements.map(renderNode)}
                </TabsContent>
                
                <TabsContent value="qualities" className="space-y-2 mt-4">
                  {qualities.map(renderNode)}
                </TabsContent>
                
                <TabsContent value="concepts" className="space-y-2 mt-4">
                  {concepts.map(renderNode)}
                </TabsContent>
                
                <TabsContent value="systems" className="space-y-2 mt-4">
                  {systems.map(renderNode)}
                </TabsContent>
              </Tabs>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Concept Details</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-lg">{selectedNode.titleEn}</h4>
                <p className="text-sm font-arabic text-muted-foreground" dir="rtl">
                  {selectedNode.titleAr}
                </p>
              </div>

              {selectedNode.descriptionEn && (
                <div>
                  <h5 className="text-sm font-medium mb-1">Description</h5>
                  <p className="text-sm text-muted-foreground">{selectedNode.descriptionEn}</p>
                </div>
              )}

              {selectedNode.descriptionAr && (
                <div>
                  <h5 className="text-sm font-medium mb-1" dir="rtl">الوصف</h5>
                  <p className="text-sm text-muted-foreground font-arabic" dir="rtl">
                    {selectedNode.descriptionAr}
                  </p>
                </div>
              )}

              {selectedNode.relatedSubstances.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium mb-2">Related Substances</h5>
                  <ScrollArea className="h-32 rounded-md border p-2">
                    <div className="space-y-1">
                      {selectedNode.relatedSubstances.slice(0, 20).map((substance, idx) => (
                        <div key={idx} className="text-sm text-muted-foreground font-arabic" dir="rtl">
                          {substance}
                        </div>
                      ))}
                      {selectedNode.relatedSubstances.length > 20 && (
                        <div className="text-xs text-muted-foreground italic">
                          +{selectedNode.relatedSubstances.length - 20} more
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {selectedNode.relatedTags.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium mb-2">Tags</h5>
                  <div className="flex flex-wrap gap-1">
                    {selectedNode.relatedTags.map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Network className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Select a concept to view details</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
