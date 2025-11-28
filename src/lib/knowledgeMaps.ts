import type { ConceptNode, KnowledgeMap, AnalysisRecord } from '@/types/api';

export const DEFAULT_CONCEPT_NODES: Omit<ConceptNode, 'id'>[] = [
  {
    titleEn: 'Fire Element',
    titleAr: 'عنصر النار',
    category: 'element',
    descriptionEn: 'The element of Fire - hot and dry in nature',
    descriptionAr: 'عنصر النار - حار وجاف في الطبيعة',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['fire', 'hot', 'dry'],
    metadata: { element: 'Fire' }
  },
  {
    titleEn: 'Water Element',
    titleAr: 'عنصر الماء',
    category: 'element',
    descriptionEn: 'The element of Water - cold and moist in nature',
    descriptionAr: 'عنصر الماء - بارد ورطب في الطبيعة',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['water', 'cold', 'moist'],
    metadata: { element: 'Water' }
  },
  {
    titleEn: 'Air Element',
    titleAr: 'عنصر الهواء',
    category: 'element',
    descriptionEn: 'The element of Air - hot and moist in nature',
    descriptionAr: 'عنصر الهواء - حار ورطب في الطبيعة',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['air', 'hot', 'moist'],
    metadata: { element: 'Air' }
  },
  {
    titleEn: 'Earth Element',
    titleAr: 'عنصر التراب',
    category: 'element',
    descriptionEn: 'The element of Earth - cold and dry in nature',
    descriptionAr: 'عنصر التراب - بارد وجاف في الطبيعة',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['earth', 'cold', 'dry'],
    metadata: { element: 'Earth' }
  },
  {
    titleEn: 'Hot Quality',
    titleAr: 'صفة الحرارة',
    category: 'quality',
    descriptionEn: 'The quality of heat - increases activity and expansion',
    descriptionAr: 'صفة الحرارة - تزيد من النشاط والتوسع',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['hot', 'heat'],
    metadata: {}
  },
  {
    titleEn: 'Cold Quality',
    titleAr: 'صفة البرودة',
    category: 'quality',
    descriptionEn: 'The quality of coldness - promotes contraction and stability',
    descriptionAr: 'صفة البرودة - تعزز الانكماش والاستقرار',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['cold', 'coolness'],
    metadata: {}
  },
  {
    titleEn: 'Moist Quality',
    titleAr: 'صفة الرطوبة',
    category: 'quality',
    descriptionEn: 'The quality of moisture - facilitates mixing and fluidity',
    descriptionAr: 'صفة الرطوبة - تسهل الخلط والسيولة',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['moist', 'wet', 'moisture'],
    metadata: {}
  },
  {
    titleEn: 'Dry Quality',
    titleAr: 'صفة الجفاف',
    category: 'quality',
    descriptionEn: 'The quality of dryness - promotes separation and fixity',
    descriptionAr: 'صفة الجفاف - تعزز الانفصال والثبات',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['dry', 'dryness'],
    metadata: {}
  },
  {
    titleEn: 'Balance Principle',
    titleAr: 'مبدأ التوازن',
    category: 'concept',
    descriptionEn: 'The principle of elemental balance and equilibrium',
    descriptionAr: 'مبدأ التوازن والتعادل العنصري',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['balance', 'equilibrium'],
    metadata: {}
  },
  {
    titleEn: 'Letter Values',
    titleAr: 'قيم الحروف',
    category: 'system',
    descriptionEn: 'The numerical values assigned to Arabic letters',
    descriptionAr: 'القيم العددية المخصصة للحروف العربية',
    relatedNodeIds: [],
    relatedSubstances: [],
    relatedTags: ['letters', 'system'],
    metadata: {}
  }
];

export function generateNodeId(): string {
  return `node-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function createDefaultMap(): Omit<KnowledgeMap, 'id' | 'createdAt' | 'lastModified'> {
  return {
    nameEn: 'Core Alchemical Concepts',
    nameAr: 'المفاهيم الأساسية للكيمياء',
    descriptionEn: 'Fundamental concepts in Jabirian alchemy',
    descriptionAr: 'المفاهيم الأساسية في الكيمياء الجابرية',
    nodes: DEFAULT_CONCEPT_NODES.map(node => ({
      ...node,
      id: generateNodeId()
    }))
  };
}

export function enrichMapWithRecords(map: KnowledgeMap, records: AnalysisRecord[]): KnowledgeMap {
  const enrichedNodes = map.nodes.map(node => {
    const relatedSubstances = new Set(node.relatedSubstances);

    if (node.category === 'element' && node.metadata?.element) {
      records.forEach(record => {
        if (record.result.dominant_element === node.metadata?.element) {
          relatedSubstances.add(record.name);
        }
      });
    }

    if (node.category === 'quality') {
      const isHot = node.relatedTags.includes('hot');
      const isCold = node.relatedTags.includes('cold');
      const isMoist = node.relatedTags.includes('moist');
      const isDry = node.relatedTags.includes('dry');

      records.forEach(record => {
        if (isHot && record.result.nature.hot_cold.value > 2) {
          relatedSubstances.add(record.name);
        }
        if (isCold && record.result.nature.hot_cold.value < -2) {
          relatedSubstances.add(record.name);
        }
        if (isMoist && record.result.nature.wet_dry.value > 2) {
          relatedSubstances.add(record.name);
        }
        if (isDry && record.result.nature.wet_dry.value < -2) {
          relatedSubstances.add(record.name);
        }
      });
    }

    return {
      ...node,
      relatedSubstances: Array.from(relatedSubstances)
    };
  });

  return {
    ...map,
    nodes: enrichedNodes
  };
}

export function findRelatedNodes(nodeId: string, map: KnowledgeMap): ConceptNode[] {
  const node = map.nodes.find(n => n.id === nodeId);
  if (!node) return [];

  return map.nodes.filter(n => 
    n.id !== nodeId && (
      node.relatedNodeIds.includes(n.id) ||
      n.relatedNodeIds.includes(nodeId) ||
      node.relatedTags.some(tag => n.relatedTags.includes(tag))
    )
  );
}

export function getNodesByCategory(map: KnowledgeMap, category: ConceptNode['category']): ConceptNode[] {
  return map.nodes.filter(node => node.category === category);
}

export function searchNodes(map: KnowledgeMap, query: string): ConceptNode[] {
  const lowerQuery = query.toLowerCase();
  return map.nodes.filter(node =>
    node.titleEn.toLowerCase().includes(lowerQuery) ||
    node.titleAr.includes(query) ||
    node.descriptionEn?.toLowerCase().includes(lowerQuery) ||
    node.descriptionAr?.includes(query) ||
    node.relatedTags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}
