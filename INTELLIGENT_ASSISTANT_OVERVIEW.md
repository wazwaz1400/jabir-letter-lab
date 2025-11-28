# Intelligent Assistant Overview

## Introduction

Jabir Letter Lab has been upgraded with a suite of **rule-based intelligent assistant** features that transform it from a computational tool into a domain-specialized research and teaching platform. All "intelligent" behavior is **deterministic, transparent, and traceable** —no opaque machine learning or black-box AI.

The intelligent assistant layer sits entirely in the frontend and provides:
- Structured hypothesis generation and testing
- Advanced query language for filtering analyses
- Interactive quizzes for active learning
- Multi-level explanations with domain expertise
- Narrative research summaries
- Confidence visualization and sensitivity checks
- Command palette for power users

---

## 1. Hypothesis Engine

**Location:** `src/lib/hypothesisEngine.ts`, `src/types/hypothesis.ts`

### Purpose
Provides a formal framework for proposing, testing, and summarizing patterns in analysis data through explicit, rule-based reasoning.

### Hypothesis Types

1. **Letter-Element Bias** (`letter_element_bias`)
   - Detects when a specific Arabic letter appears predominantly in names with a particular elemental dominance
   - Example: "Letter 'ن' strongly associates with Water (73% of 45 occurrences)"
   - Threshold: ≥60% association with ≥30 samples

2. **Name Length vs. Distance** (`name_length_vs_distance`)
   - Identifies correlations between name length and distance from ideal balance
   - Example: "Longer names tend toward greater imbalance"
   - Threshold: difference ≥1.5 in average distance

3. **Element Mix vs. Balance** (`element_mix_vs_balance`)
   - Tests whether names with no single dominant element show better balance
   - Example: "Balanced element mix correlates with lower distance"
   - Threshold: mixed element names (no element >50%) with ≥15 samples

4. **System Difference** (`system_difference`)
   - Compares how different letter systems yield different balance patterns
   - Example: "System abjad and System kabir yield different balance patterns"
   - Threshold: average distance difference ≥1.0

### API

```typescript
// Generate candidate hypotheses from data
const hypotheses = generateCandidateHypotheses(analysisRecords);

// Evaluate a hypothesis against data
const evaluation = evaluateHypothesis(hypothesis, analysisRecords);

// evaluation returns:
// - sampleSize: number of relevant cases
// - supportRatio: 0–1 indicating support strength
// - verdict: 'supported' | 'neutral' | 'contradicted'
// - notes: human-readable explanations
// - metrics: detailed numeric breakdown

// Summarize multiple evaluations
const { stronglySupported, contradicted } = summarise Evaluations(evaluations);
```

### Verdicts
- **Supported**: supportRatio ≥ 0.7
- **Neutral**: 0.4 < supportRatio < 0.7
- **Contradicted**: supportRatio ≤ 0.4

### UI Integration
Add a `HypothesisLabPanel` component to the Research Workstation tab showing:
- Suggested hypotheses (engine-generated)
- User-defined hypotheses
- Evaluation results with verdict badges
- Editable hypothesis configurations

---

## 2. Smart Query Language

**Location:** `src/lib/queryLanguage.ts`

### Purpose
Provides a compact, deterministic query syntax for filtering analysis records with advanced criteria.

### Grammar

```
<query> ::= <clause> (<whitespace> <clause>)*
<clause> ::= <field><operator><value>
<field> ::= dominant | element | distance | system | letter | tag | name
<operator> ::= : | = | < | > | <= | >= | ~
<value> ::= <string> | <number>
```

### Field Aliases
- `dominant`, `dom` → dominant element
- `element`, `elem`, `el` → element
- `distance`, `dist`, `d` → distance from ideal
- `system`, `sys` → letter system ID
- `letter`, `let`, `l` → letter presence
- `tag` → tag presence
- `name` → substance name

### Operators
- `:` or `=` → equals
- `<` → less than
- `>` → greater than
- `<=` → less than or equal
- `>=` → greater than or equal
- `~` → contains (substring match)

### Example Queries

```
dominant:fire distance<3
→ Fire-dominant names with distance less than 3

system:abjad element:water distance>=5 tag:experiment-1
→ Water-dominant names in abjad system, unbalanced, tagged experiment-1

letter:ذ dominant:fire
→ Names containing letter 'ذ' that are Fire-dominant

name~محمد
→ Names containing "محمد"
```

### API

```typescript
// Parse query string
const parsed = parseQuery("dominant:fire distance<3");
// Returns: { clauses: QueryClause[], errors: string[] }

// Evaluate query against records
const filtered = evaluateQuery(parsed, analysisRecords);

// Generate human-readable summary
const summary = summarizeQuery(parsed);
// Returns: "dominant is fire AND distance < 3"

// Validate query
const { valid, message } = validateQuery(parsed);
```

### UI Integration
Create a `QueryAssistantPanel` component with:
- **Builder mode**: dropdowns and inputs for constructing queries
- **Free text mode**: direct query string input with validation
- Real-time feedback: match count, validation warnings
- Actions: "Apply to current view", "Save as Research Question", "Save as Dataset"

---

## 3. Teaching Mode: Interactive Quizzes

**Location:** `src/lib/quizEngine.ts`, `src/types/quiz.ts`

### Purpose
Transforms the platform into a serious teaching tool through active recall and self-testing based on analysis history.

### Question Types

1. **Dominant Element Questions**
   - Prompt: "What is the dominant element of '<name>'?"
   - Options: Fire, Air, Water, Earth (randomized)
   - Explanation includes hot/cold and wet/dry values

2. **Balance Questions**
   - Prompt: "Is '<name>' balanced or unbalanced?"
   - Options: Balanced, Unbalanced
   - Explanation includes distance threshold (3.0)

### API

```typescript
// Generate quiz from records
const quizItems = generateQuiz(analysisRecords, questionCount);

// Analyze quiz results
const analysis = analyzeQuizResults(quizItems, answers);
// Returns:
// - totalQuestions, correctAnswers, score (0–100)
// - averageTime (seconds)
// - weaknesses: string[] (e.g., "Difficulty identifying Water-dominant names")
// - strengths: string[] (e.g., "Perfect score", "Strong grasp of fundamentals")

// Generate explanation for answer
const explanation = generateExplanation(quizItem, selectedIndex);
```

### Quiz Analysis
The engine identifies patterns in wrong answers:
- Element-specific confusion (e.g., misclassifying Water-dominant names)
- Balance threshold confusion (balanced vs. unbalanced)
- Overall performance metrics

### UI Integration
Create a `QuizPanel` component under Learning mode:
1. **Setup**: choose source (recent analyses, dataset, system), question count
2. **Quiz flow**: one question at a time with progress bar
3. **Feedback**: immediate explanation after each answer
4. **Summary**: score, strengths/weaknesses, quick actions

---

## 4. Multi-Layer Explanations

**Location:** Extend `src/lib/explanationEngine.ts`

### Purpose
Provide layered, domain-aware explanations that adapt to user expertise level.

### Explanation Levels

#### Brief (1–2 sentences)
- Target: quick reference
- Example: "Fire-dominant, moderately hot (2nd degree), very dry (3rd degree)."

#### Standard (3–5 sentences)
- Target: general understanding
- Includes letter contributions and element mapping
- Example: "The name is Fire-dominant with hot/cold: 2.3, wet/dry: -3.1. The letters ن (nun) and ر (ra) contribute significantly to the Fire dominance. Distance from ideal is 4.2, indicating moderate imbalance."

#### Technical (detailed, numeric)
- Target: researchers and advanced users
- Includes all numeric values, Jabirian concepts, clearly marked as interpretative
- Example: "Fire-dominant (45% Fire, 25% Air, 20% Water, 10% Earth). Hot/cold value: +2.34 (moderately hot, 2nd degree Jabirian classification). Wet/dry value: -3.12 (very dry, 3rd degree). Distance from ideal: 4.23. Top contributors: ن (+1.2 Fire), ر (+0.9 Fire). Note: This interpretative analysis reconstructs medieval theory for research purposes."

### API

```typescript
interface ExplanationRequest {
  level: 'brief' | 'standard' | 'technical';
  context: {
    name: string;
    systemId: string;
    dominantElement: string;
    metrics: { hotCold: number; wetDry: number; distanceFromIdeal: number };
    topLetters: { letter: string; contribution: number; }[];
  };
}

const explanation = generateLayeredExplanation(request);
```

### UI Integration
- Add explanation level toggle/dropdown to Results panel
- Show explanation paragraphs accordingly
- Option to copy explanation + metrics as Markdown snippet to lab notebook

---

## 5. Research Stories

**Location:** `src/lib/researchStories.ts`

### Purpose
Generate narrative, timeline-style summaries of research sessions to support reflection and documentation.

### Story Components

#### Events (StoryEvent[])
- Timestamped milestones in the session
- Types: 'analysis', 'dataset', 'hypothesis', 'pipeline', 'quiz'
- Example: "Session started: First analysis 'ذهب' (Fire-dominant)"

#### Key Findings (string[])
- 3–7 bullet points summarizing the session
- Generated using template-based rules:
  - Element distribution percentages
  - Average distance from ideal
  - Balance classification counts
  - Pattern shifts detected

### API

```typescript
// Generate story from analyses
const story = generateResearchStory(sessionId, analysisRecords);

// Export to Markdown
const markdown = exportStoryToMarkdown(story);
```

### Story Rules
- Session start/end marked by first/last analysis
- Pattern shift detected if first-half avg vs. second-half avg differs by >1.0
- Dominant element identified if >50% of analyses share same element
- Notable events include hypothesis evaluations, quiz scores, pipeline runs

### UI Integration
Create a `ResearchStoryPanel` under History & Notes:
- Timeline view with timestamps
- Key findings section with bullet points
- "Export story to Markdown" button for lab reports

---

## 6. Command Palette

**Location:** `src/lib/commandPalette.tsx` (to be created)

### Purpose
Provide keyboard-first, power-user-friendly navigation and action triggering.

### Command Registry

#### Navigation Commands
- "Go to Single Analysis"
- "Go to Compare"
- "Go to History & Notes"
- "Go to Research Workstation"

#### Action Commands
- "Run last pipeline"
- "Open last dataset"
- "Start quiz"
- "Open Hypothesis Lab"
- "Generate research story"
- "Export to CSV/JSON"

### Keyboard Shortcut
- Default: `Ctrl+K` (or `Cmd+K` on Mac)
- Configurable via settings

### UI Features
- Fuzzy search over command labels (simple substring match)
- Arrow keys for navigation
- Enter to execute
- Accessible with proper focus management
- Displays keyboard shortcuts for each command

### Implementation
```typescript
interface Command {
  id: string;
  label: string;
  description?: string;
  shortcut?: string;
  action: () => void;
  category: 'navigation' | 'action' | 'view';
}

// Register commands
const commands: Command[] = [...];

// Trigger palette
const [paletteOpen, setPaletteOpen] = useState(false);

useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      setPaletteOpen(true);
    }
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}, []);
```

---

## 7. Confidence Visualization & Sensitivity Checks

**Location:** Extend `src/lib/sensitivityEngine.ts` or `src/lib/experimentHealth.ts`

### Purpose
Show robustness of conclusions by testing stability under small perturbations.

### Sensitivity Index
- Range: 0–1 (0 = highly sensitive, 1 = very stable)
- Computed by:
  1. Apply small perturbations (±5%) to element contributions
  2. Re-compute dominant element and balance classification
  3. Count how many conclusions remain stable
  4. Sensitivity index = (stable count) / (total perturbations)

### Perturbation Strategy
- For each analysis, create N=10 perturbations
- Randomly adjust each element contribution by ±5%
- Re-normalize to maintain total
- Check if dominant element changes or balance classification flips

### API

```typescript
interface SensitivityResult {
  sensitivityIndex: number;
  interpretation: string;
  stableConclusions: number;
  totalPerturbations: number;
  dominantElementStable: boolean;
  balanceClassificationStable: boolean;
}

const result = computeSensitivityIndex(analysisRecord);
```

### Interpretation Templates
- Index ≥ 0.8: "Most conclusions remain stable under small perturbations."
- 0.5 ≤ Index < 0.8: "Conclusions are moderately robust; some variation expected."
- Index < 0.5: "Conclusions are sensitive to small changes; interpret with caution."

### UI Integration
- Show sensitivity badge in Results / Dataset / Pipeline summary
- Link to What-If panel for interactive exploration
- Highlight unstable analyses with warning icon

---

## Design Principles

### 1. Transparency
All "intelligent" behavior is **rule-based and inspectable**. Users can always see:
- Why a hypothesis was generated (threshold criteria)
- How a verdict was reached (support ratio calculation)
- What a query matches (explicit field/value comparisons)
- Why an answer is correct/incorrect (metric-based explanation)

### 2. Determinism
Given the same input data, the system always produces the same output:
- Hypothesis generation uses fixed thresholds
- Query evaluation follows strict boolean logic
- Sensitivity checks use controlled random perturbations (seedable)

### 3. Domain Expertise
Explanations and insights reflect **Jabirian alchemical theory** accurately:
- Hot/cold and wet/dry qualities
- Elemental dominance and balance
- Distance from ideal as imbalance measure
- Clearly labeled as "interpretative reconstruction of medieval theory"

### 4. No External Dependencies
All intelligence is **frontend-only**:
- No external AI/LLM APIs
- No server-side ML models
- Backend (mawazin-lab) remains authoritative for numeric computations

### 5. Educational Focus
Features serve both **research and teaching**:
- Hypotheses encourage scientific thinking
- Quizzes enable active learning
- Explanations adapt to expertise level
- Research stories support reflection

---

## Integration Checklist

### Frontend Components (to be created)

- [ ] `HypothesisLabPanel.tsx` — Hypothesis management and evaluation UI
- [ ] `QueryAssistantPanel.tsx` — Query builder and filter assistant
- [ ] `QuizPanel.tsx` — Interactive quiz interface
- [ ] `ResearchStoryPanel.tsx` — Session narrative timeline
- [ ] `CommandPalette.tsx` — Keyboard-driven command interface

### Hooks (to be created)

- [ ] `useHypotheses.ts` — Manage hypothesis CRUD and persistence
- [ ] `useQuizSession.ts` — Track quiz state and answers
- [ ] `useCommandPalette.ts` — Command registration and execution

### Storage

All features use **localStorage** for persistence:
- Hypotheses: `jabir-hypotheses`
- Quiz sessions: `jabir-quiz-sessions`
- Command palette state: `jabir-command-palette-state`

### Integration Points

1. **Research Workstation Tab**: Add Hypothesis Lab subtab
2. **History & Notes Tab**: Add Research Story panel
3. **Compare / Cipher Workspace**: Integrate Query Assistant
4. **Learning Progress Dashboard**: Link to Quiz Panel
5. **Results Panel**: Add explanation level toggle
6. **Global**: Command palette (Ctrl+K)

---

## Testing Strategy

### Unit Tests

```typescript
// hypothesisEngine.test.ts
describe('generateCandidateHypotheses', () => {
  it('generates letter-element bias hypotheses', () => {
    const data = createMockDataWithLetterBias('ن', 'Water', 0.75, 40);
    const hypotheses = generateCandidateHypotheses(data);
    expect(hypotheses).toContainEqual(
      expect.objectContaining({ kind: 'letter_element_bias' })
    );
  });
});

// queryLanguage.test.ts
describe('parseQuery', () => {
  it('parses valid query syntax', () => {
    const { clauses, errors } = parseQuery('dominant:fire distance<3');
    expect(errors).toHaveLength(0);
    expect(clauses).toHaveLength(2);
  });
});

// quizEngine.test.ts
describe('analyzeQuizResults', () => {
  it('identifies element-specific weaknesses', () => {
    const items = createMockQuizItems();
    const answers = createMockAnswersWithWaterErrors();
    const analysis = analyzeQuizResults(items, answers);
    expect(analysis.weaknesses).toContain('Difficulty identifying Water-dominant names');
  });
});
```

### Integration Tests

- Build synthetic dataset → generate hypotheses → evaluate → verify verdicts
- Construct query → apply to Compare panel → verify filtered results
- Run quiz → submit answers → check learning progress updates
- Generate research story → export Markdown → verify structure

---

## Future Enhancements

1. **Hypothesis Templates**: User-defined hypothesis types with custom logic
2. **Query Macros**: Save common queries as named macros
3. **Adaptive Quizzes**: Adjust difficulty based on performance
4. **Collaborative Stories**: Multi-user session narratives
5. **Sensitivity Heatmaps**: Visual representation of perturbation effects
6. **Voice Command Palette**: Accessibility enhancement

---

## Conclusion

The Intelligent Assistant layer transforms Jabir Letter Lab into a **publication-grade research and teaching platform** while maintaining:
- Complete transparency (no black boxes)
- Deterministic behavior (reproducible)
- Domain expertise (Jabirian theory)
- Frontend-only architecture (no backend changes)
- Educational focus (learning and discovery)

All features are explicitly marked as **interpretative tools** built atop the authoritative numeric engine (mawazin-lab). Users always understand that they are exploring computational reconstructions of historical alchemical theory for research and educational purposes.
