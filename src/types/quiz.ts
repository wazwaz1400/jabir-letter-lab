export interface QuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  metadata: {
    name: string;
    systemId: string;
    metrics: {
      dominantElement: string;
      hotCold: number;
      wetDry: number;
      distanceFromIdeal: number;
    };
  };
}

export interface QuizAnswer {
  itemId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeSpent: number;
}

export interface QuizSession {
  id: string;
  items: QuizItem[];
  answers: QuizAnswer[];
  startedAt: string;
  completedAt?: string;
  score: number;
}

export interface QuizAnalysis {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  averageTime: number;
  weaknesses: string[];
  strengths: string[];
}
