import type { LearningObjective, LearningProgress, AnalysisRecord, LetterSystem } from '@/types/api';

export const DEFAULT_LEARNING_OBJECTIVES: Omit<LearningObjective, 'completed' | 'completedAt'>[] = [
  {
    id: 'basics-first-analysis',
    titleEn: 'First Analysis',
    titleAr: 'التحليل الأول',
    category: 'basics',
    descriptionEn: 'Complete your first substance analysis',
    descriptionAr: 'أكمل تحليل المادة الأول',
    requiredActions: [{ type: 'analysis_count', target: 1 }]
  },
  {
    id: 'basics-ten-analyses',
    titleEn: 'Experienced Analyst',
    titleAr: 'محلل ذو خبرة',
    category: 'basics',
    descriptionEn: 'Complete 10 substance analyses',
    descriptionAr: 'أكمل 10 تحليلات للمواد',
    requiredActions: [{ type: 'analysis_count', target: 10 }]
  },
  {
    id: 'elements-explore-fire',
    titleEn: 'Fire Explorer',
    titleAr: 'مستكشف النار',
    category: 'elements',
    descriptionEn: 'Analyze a substance with Fire as the dominant element',
    descriptionAr: 'قم بتحليل مادة مع النار كعنصر مهيمن',
    requiredActions: [{ type: 'element_explored', target: 'Fire' }]
  },
  {
    id: 'elements-explore-water',
    titleEn: 'Water Explorer',
    titleAr: 'مستكشف الماء',
    category: 'elements',
    descriptionEn: 'Analyze a substance with Water as the dominant element',
    descriptionAr: 'قم بتحليل مادة مع الماء كعنصر مهيمن',
    requiredActions: [{ type: 'element_explored', target: 'Water' }]
  },
  {
    id: 'elements-explore-air',
    titleEn: 'Air Explorer',
    titleAr: 'مستكشف الهواء',
    category: 'elements',
    descriptionEn: 'Analyze a substance with Air as the dominant element',
    descriptionAr: 'قم بتحليل مادة مع الهواء كعنصر مهيمن',
    requiredActions: [{ type: 'element_explored', target: 'Air' }]
  },
  {
    id: 'elements-explore-earth',
    titleEn: 'Earth Explorer',
    titleAr: 'مستكشف التراب',
    category: 'elements',
    descriptionEn: 'Analyze a substance with Earth as the dominant element',
    descriptionAr: 'قم بتحليل مادة مع التراب كعنصر مهيمن',
    requiredActions: [{ type: 'element_explored', target: 'Earth' }]
  },
  {
    id: 'elements-all-four',
    titleEn: 'Master of Elements',
    titleAr: 'سيد العناصر',
    category: 'elements',
    descriptionEn: 'Analyze substances from all four elements',
    descriptionAr: 'قم بتحليل المواد من جميع العناصر الأربعة',
    requiredActions: [
      { type: 'element_explored', target: 'Fire' },
      { type: 'element_explored', target: 'Water' },
      { type: 'element_explored', target: 'Air' },
      { type: 'element_explored', target: 'Earth' }
    ]
  },
  {
    id: 'systems-use-multiple',
    titleEn: 'System Comparator',
    titleAr: 'مقارن الأنظمة',
    category: 'systems',
    descriptionEn: 'Use at least 2 different letter systems',
    descriptionAr: 'استخدم نظامين مختلفين على الأقل',
    requiredActions: [{ type: 'system_used', target: 2 }]
  },
  {
    id: 'analysis-first-comparison',
    titleEn: 'Comparative Scholar',
    titleAr: 'باحث مقارن',
    category: 'analysis',
    descriptionEn: 'Complete your first comparison analysis',
    descriptionAr: 'أكمل تحليلك المقارن الأول',
    requiredActions: [{ type: 'comparison_done', target: 1 }]
  },
  {
    id: 'advanced-protocol-complete',
    titleEn: 'Protocol Master',
    titleAr: 'سيد البروتوكول',
    category: 'advanced',
    descriptionEn: 'Complete a research protocol',
    descriptionAr: 'أكمل بروتوكول بحثي',
    requiredActions: [{ type: 'protocol_completed', target: 1 }]
  }
];

export function calculateProgress(
  objective: LearningObjective,
  records: AnalysisRecord[],
  systems: LetterSystem[],
  metadata: {
    comparisonCount?: number;
    protocolsCompleted?: number;
  }
): LearningProgress {
  const milestones: LearningProgress['milestones'] = [];
  let totalRequired = objective.requiredActions.length;
  let totalAchieved = 0;

  for (const action of objective.requiredActions) {
    let achieved = false;

    switch (action.type) {
      case 'analysis_count':
        achieved = records.length >= (action.target as number);
        if (achieved && records.length === action.target) {
          milestones.push({
            description: `Completed ${action.target} analyses`,
            achievedAt: records[records.length - 1]?.timestamp || new Date().toISOString()
          });
        }
        break;

      case 'element_explored':
        const element = action.target as string;
        const elementRecord = records.find(r => r.result.dominant_element === element);
        achieved = !!elementRecord;
        if (achieved && elementRecord) {
          milestones.push({
            description: `Explored ${element}`,
            achievedAt: elementRecord.timestamp
          });
        }
        break;

      case 'system_used':
        const uniqueSystems = new Set(records.map(r => r.systemId));
        achieved = uniqueSystems.size >= (action.target as number);
        break;

      case 'comparison_done':
        achieved = (metadata.comparisonCount || 0) >= (action.target as number);
        break;

      case 'protocol_completed':
        achieved = (metadata.protocolsCompleted || 0) >= (action.target as number);
        break;
    }

    if (achieved) {
      totalAchieved++;
    }
  }

  const progress = totalRequired > 0 ? (totalAchieved / totalRequired) * 100 : 0;
  const completed = progress === 100;

  return {
    objectiveId: objective.id,
    progress,
    completed,
    completedAt: completed ? (milestones[milestones.length - 1]?.achievedAt || new Date().toISOString()) : undefined,
    milestones
  };
}

export function getAllProgress(
  objectives: LearningObjective[],
  records: AnalysisRecord[],
  systems: LetterSystem[],
  metadata: {
    comparisonCount?: number;
    protocolsCompleted?: number;
  }
): Map<string, LearningProgress> {
  const progressMap = new Map<string, LearningProgress>();

  for (const objective of objectives) {
    const progress = calculateProgress(objective, records, systems, metadata);
    progressMap.set(objective.id, progress);
  }

  return progressMap;
}

export function getObjectivesByCategory(
  objectives: LearningObjective[],
  category: LearningObjective['category']
): LearningObjective[] {
  return objectives.filter(obj => obj.category === category);
}

export function getNextObjectives(
  objectives: LearningObjective[],
  progressMap: Map<string, LearningProgress>,
  limit = 3
): LearningObjective[] {
  return objectives
    .filter(obj => {
      const progress = progressMap.get(obj.id);
      return !progress?.completed;
    })
    .sort((a, b) => {
      const progressA = progressMap.get(a.id)?.progress || 0;
      const progressB = progressMap.get(b.id)?.progress || 0;
      return progressB - progressA;
    })
    .slice(0, limit);
}

export function getCategoryProgress(
  category: LearningObjective['category'],
  objectives: LearningObjective[],
  progressMap: Map<string, LearningProgress>
): { completed: number; total: number; percentage: number } {
  const categoryObjectives = getObjectivesByCategory(objectives, category);
  const completed = categoryObjectives.filter(obj => progressMap.get(obj.id)?.completed).length;
  const total = categoryObjectives.length;
  const percentage = total > 0 ? (completed / total) * 100 : 0;

  return { completed, total, percentage };
}

export function getRecentAchievements(
  progressMap: Map<string, LearningProgress>,
  objectives: LearningObjective[],
  limit = 5
): Array<{ objective: LearningObjective; completedAt: string }> {
  const achievements: Array<{ objective: LearningObjective; completedAt: string }> = [];

  for (const objective of objectives) {
    const progress = progressMap.get(objective.id);
    if (progress?.completed && progress.completedAt) {
      achievements.push({
        objective,
        completedAt: progress.completedAt
      });
    }
  }

  return achievements
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, limit);
}
