export type LessonStepKind =
  | "read"
  | "analyze_single"
  | "analyze_batch"
  | "compare_systems"
  | "reflection_question";

export interface LessonStep {
  id: string;
  kind: LessonStepKind;
  title: string;
  description: string;
  payload?: Record<string, unknown>;
}

export interface Lesson {
  id: string;
  title: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  steps: LessonStep[];
}

export interface LessonProgress {
  lessonId: string;
  completedStepIds: string[];
}

const LESSONS: Lesson[] = [
  {
    id: "lesson-001-basics",
    title: "Introduction to Letter Balance",
    difficulty: "beginner",
    estimatedMinutes: 10,
    steps: [
      {
        id: "step-001-read-intro",
        kind: "read",
        title: "Understanding Jabirian Theory",
        description: "Letter balance (mīzān al-ḥurūf) is a medieval alchemical theory attributed to Jābir ibn Ḥayyān. Each Arabic letter carries elemental qualities (fire, air, water, earth) and natures (hot/cold, moist/dry). The balance of a substance's name reflects its theoretical properties.",
      },
      {
        id: "step-001-analyze-gold",
        kind: "analyze_single",
        title: "Analyze Your First Substance",
        description: "Let's analyze 'ذهب' (gold/dhahab). Click 'Run this step' to pre-populate the Single Analysis form with this example.",
        payload: {
          substanceName: "ذهب",
          systemId: "balance_of_letters",
        },
      },
      {
        id: "step-001-reflection",
        kind: "reflection_question",
        title: "Reflection",
        description: "What did you notice about the elemental distribution of gold? Which element was dominant? Consider how medieval alchemists might have interpreted this balance in their practical work.",
      },
    ],
  },
  {
    id: "lesson-002-letter-effects",
    title: "Effect of Adding Letters",
    difficulty: "beginner",
    estimatedMinutes: 15,
    steps: [
      {
        id: "step-002-read-intro",
        kind: "read",
        title: "How Letters Influence Balance",
        description: "Each letter contributes specific qualities to the overall balance. By analyzing similar words with one letter difference, we can observe how individual letters shift the elemental profile.",
      },
      {
        id: "step-002-analyze-base",
        kind: "analyze_single",
        title: "Analyze Base Word: 'نار' (Fire)",
        description: "Start by analyzing 'نار' (nār - fire). Note its hot/cold and moist/dry values.",
        payload: {
          substanceName: "نار",
          systemId: "balance_of_letters",
        },
      },
      {
        id: "step-002-analyze-variant",
        kind: "analyze_single",
        title: "Analyze Variant: 'نور' (Light)",
        description: "Now analyze 'نور' (nūr - light). Compare how replacing 'ا' with 'و' changes the balance.",
        payload: {
          substanceName: "نور",
          systemId: "balance_of_letters",
        },
      },
      {
        id: "step-002-reflection",
        kind: "reflection_question",
        title: "Observation",
        description: "How did the balance shift between 'نار' and 'نور'? Which quality changed more: hot/cold or moist/dry? Use the History & Notes tab to record your observations.",
      },
    ],
  },
  {
    id: "lesson-003-system-comparison",
    title: "Comparing Letter Systems",
    difficulty: "intermediate",
    estimatedMinutes: 20,
    steps: [
      {
        id: "step-003-read-intro",
        kind: "read",
        title: "Different Letter System Interpretations",
        description: "Multiple letter systems exist in the Jabirian corpus. Different manuscripts assign different values to letters. Comparing how systems interpret the same substance reveals the variability and debates within medieval alchemy.",
      },
      {
        id: "step-003-compare-systems",
        kind: "compare_systems",
        title: "Compare Systems on 'ماء' (Water)",
        description: "Use the Reliability Lab or Compare panel to analyze 'ماء' (water) across available systems. Note agreements and disagreements.",
        payload: {
          substanceName: "ماء",
          systemIds: ["balance_of_letters"],
        },
      },
      {
        id: "step-003-reflection",
        kind: "reflection_question",
        title: "Interpret Disagreements",
        description: "If systems disagree, what might that tell us about the transmission of alchemical knowledge? Consider manuscript variations, regional differences, or theoretical schools.",
      },
    ],
  },
  {
    id: "lesson-004-corpus-patterns",
    title: "Exploring Corpus Patterns",
    difficulty: "intermediate",
    estimatedMinutes: 25,
    steps: [
      {
        id: "step-004-read-intro",
        kind: "read",
        title: "Corpus-Level Analysis",
        description: "Analyzing multiple substances together reveals patterns: which letters tend toward hot or cold, how elements distribute across a corpus, and whether certain categories (metals, plants, minerals) share balance profiles.",
      },
      {
        id: "step-004-batch",
        kind: "analyze_batch",
        title: "Batch Analyze a Small Corpus",
        description: "Create or load a small dataset of related substances (e.g., metals: ذهب, فضة, نحاس). Use the Corpus Explorer to batch-analyze them and view distributions.",
        payload: {
          suggestedDataset: "metals",
          systemId: "balance_of_letters",
        },
      },
      {
        id: "step-004-reflection",
        kind: "reflection_question",
        title: "Pattern Recognition",
        description: "What patterns did you observe? Do metals cluster in a particular region of hot/cold and moist/dry space? How does this compare to medieval theories of metallic properties?",
      },
    ],
  },
  {
    id: "lesson-005-advanced-metrics",
    title: "Interpreting Reliability Metrics",
    difficulty: "advanced",
    estimatedMinutes: 30,
    steps: [
      {
        id: "step-005-read-intro",
        kind: "read",
        title: "Beyond Surface Values",
        description: "Reliability Lab and Dataset Diagnostics provide meta-level insights: how consistent are results across systems? How skewed is a dataset? Are there outliers? These tools help assess the robustness of findings.",
      },
      {
        id: "step-005-diagnostics",
        kind: "analyze_batch",
        title: "Run Dataset Diagnostics",
        description: "Select a dataset in the Research Workstation. Run Dataset Diagnostics to see quality scores, coverage, and skewness metrics. Note any warnings or flags.",
        payload: {
          view: "dataset_diagnostics",
        },
      },
      {
        id: "step-005-reflection",
        kind: "reflection_question",
        title: "Critical Assessment",
        description: "Based on the diagnostics, how confident should you be in conclusions drawn from this dataset? What would improve its quality? Consider sample size, letter coverage, and balance distribution.",
      },
    ],
  },
];

export function getAvailableLessons(): Lesson[] {
  return LESSONS;
}

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find(lesson => lesson.id === id);
}

export function markStepCompleted(
  progress: LessonProgress,
  stepId: string
): LessonProgress {
  if (progress.completedStepIds.includes(stepId)) {
    return progress;
  }

  return {
    ...progress,
    completedStepIds: [...progress.completedStepIds, stepId],
  };
}

export function isStepCompleted(progress: LessonProgress, stepId: string): boolean {
  return progress.completedStepIds.includes(stepId);
}

export function getLessonCompletionPercentage(lesson: Lesson, progress: LessonProgress): number {
  if (lesson.steps.length === 0) return 0;
  const completed = lesson.steps.filter(step => isStepCompleted(progress, step.id)).length;
  return Math.round((completed / lesson.steps.length) * 100);
}

export function isLessonCompleted(lesson: Lesson, progress: LessonProgress): boolean {
  return lesson.steps.every(step => isStepCompleted(progress, step.id));
}

export function getNextIncompleteStep(lesson: Lesson, progress: LessonProgress): LessonStep | undefined {
  return lesson.steps.find(step => !isStepCompleted(progress, step.id));
}
