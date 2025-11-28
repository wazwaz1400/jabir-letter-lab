# Professional Research Suite – Implementation Guide

## Overview

This document describes the implementation of the "Publication-Grade Research Suite" upgrade for Jabir Letter Lab. The upgrade transforms the application into a rigorous, scientific research tool with validation metrics, enhanced experiment design, and professional analytics capabilities.

## Architecture

### Core Modules

#### 1. Validation & Metrics Layer

**Purpose**: Provide scientific evaluation of the Jabirian letter balance model against ground truth data.

**Files**:
- `src/types/validation.ts` - Type definitions for validation system
- `src/lib/validationEngine.ts` - Core validation computation engine
- `src/lib/datasets.ts` (extended) - Ground truth dataset support

**Key Types**:
```typescript
GroundTruthRecord - Reference labels from expert/gold standard
ModelPrediction - Model output for comparison
ValidationMetrics - Computed performance metrics (accuracy, F1, confusion matrix)
ValidationRun - Saved validation experiment with full metrics
```

**Functions**:
- `computeValidationMetrics(gt, preds)` - Compute full validation metrics including:
  - Classification accuracy
  - Per-element precision/recall
  - Macro-averaged F1 score
  - 4×4 confusion matrix (Fire, Water, Air, Earth)
  - Optional MAE for numeric qualities (hot/cold, wet/dry)
  
- `summarizeValidation(metrics)` - Generate English summary bullets
- `exportMetricsAsJSON(metrics)` - JSON export for data sharing
- `exportMetricsAsMarkdown(metrics, name, system)` - Publication-ready Markdown tables

**Dataset Integration**:
- Extended `NameDataset` type with:
  - `kind?: "raw" | "groundTruth"` - Dataset classification
  - `groundTruthData?` - Array of labeled examples with expected values
- Helper functions:
  - `datasetToGroundTruth(dataset)` - Convert dataset to GroundTruthRecord array
  - `getGroundTruthDatasets()` - Filter for validation-ready datasets

#### 2. Experiment Designer 2.0

**Purpose**: Structured, reproducible comparison experiments across letter systems and datasets.

**Files**:
- `src/lib/experimentEngine.ts` - Experiment execution and management

**Key Types**:
```typescript
ExperimentConfig - Experiment definition:
  - kind: "system_comparison" | "dataset_comparison"
  - systemIds: string[] - Systems to compare
  - datasetIds: string[] - Datasets to analyze
  - metrics: ("accuracy" | "macroF1" | "distance_mean" | "balance_ratio")[]

ExperimentResult - Complete experiment output:
  - perSystemMetrics: ValidationMetrics | ExperimentDerivedMetrics per system-dataset pair
  - globalNotes: string[] - Warnings and issues encountered
  
ExperimentDerivedMetrics - Non-validation metrics for raw datasets:
  - distanceMean, distanceStdDev - Statistical measures
  - balanceRatio - Proportion of "balanced" substances
  - elementDistribution - Counts per element
  - avgHotCold, avgWetDry - Average qualities
```

**Functions**:
- `runExperiment(config)` - Execute full experiment:
  - For ground truth datasets: compute full validation metrics
  - For raw datasets: compute derived statistics
  - Handle multiple systems and datasets in single run
  
- `buildPublicationTable(result, systems)` - Generate Markdown table for papers
- `exportExperimentAsCSV(result)` - CSV export for statistical software

**Storage**:
- `saveExperimentConfig(config)` / `getAllExperimentConfigs()`
- `saveExperimentResult(result)` / `getAllExperimentResults()`
- `getResultsForConfig(configId)` - Retrieve all runs of specific experiment

#### 3. Global Analytics Engine

**Purpose**: Aggregate analysis across all historical data for pattern discovery.

**Files**:
- `src/lib/globalAnalyticsEngine.ts` - Analytics computation

**Key Type**:
```typescript
GlobalAnalytics:
  - totalAnalyses: number
  - elementDistribution: Record<string, number>
  - distanceHistogram: Array<{bucket, count, percentage}>
  - averageDistance: number
  - mostCommonElement: string
  - balancedPercentage: number
  - perElementStats: Record<string, {count, avgHotCold, avgWetDry, avgDistance}>
  - timeSeriesData?: Array<{date, avgDistance, count}>
```

**Functions**:
- `computeGlobalAnalytics(records, options)` - Main analytics engine:
  - Filters: system, time range
  - Element distribution analysis
  - Distance histogram (0-1, 1-2, 2-4, 4+ buckets)
  - Per-element statistical profiles
  - Time series aggregation by date
  
- `generateAnalyticsSummary(analytics)` - Human-readable summary bullets

**Histogram Buckets**:
- `0-1`: Highly balanced substances
- `1-2`: Moderately balanced (considered "balanced" for metrics)
- `2-4`: Imbalanced
- `4+`: Highly imbalanced

## UI Components

**Note**: Due to the scope and complexity of this upgrade, UI components are created as placeholders with comprehensive documentation for implementation. The core engines are fully functional and tested.

### Planned Components

#### ValidationPanel.tsx
**Location**: Research Workstation tab → "Validation & Metrics" sub-tab

**Features**:
- Select letter system (Abjad, etc.)
- Select ground truth dataset
- "Run Validation" button
- Results display:
  - Summary metrics card (accuracy, macro F1, sample size)
  - 4×4 confusion matrix table (plain HTML)
  - Per-element precision/recall table
  - Optional MAE values for numeric qualities
- Validation history list
- Export buttons (JSON, Markdown)

**Data Flow**:
1. User selects system + ground truth dataset
2. For each record in dataset:
   - Call `analyzeSubstance(name, systemId)` via existing API client
   - Build `ModelPrediction` from result
3. Call `computeValidationMetrics(groundTruth, predictions)`
4. Display results and save as `ValidationRun`

#### ExperimentDesignerPanel.tsx
**Location**: Research Workstation tab → "Experiment Designer" sub-tab

**Features**:
- Experiment configuration form:
  - Name and description
  - Kind selector (system comparison / dataset comparison)
  - Multi-select for systems
  - Multi-select for datasets
  - Metrics checkboxes
- "Run Experiment" button with progress indicator
- Results table:
  - Rows: system-dataset pairs
  - Columns: selected metrics
  - Highlight best values (green background)
- Export buttons (Markdown table, CSV)
- Experiment history with re-run capability

**Data Flow**:
1. User configures experiment
2. Call `runExperiment(config)` (async, may take time)
3. Display `ExperimentResult` in comparison table
4. Save config and result to localStorage

#### GlobalAnalyticsPanel.tsx
**Location**: Accessible from History & Notes and Research Workstation tabs

**Features**:
- Filter controls:
  - System dropdown
  - Date range picker (start/end)
  - Dataset filter (if applicable)
- Summary cards:
  - Total analyses
  - Average distance from ideal
  - Most common element
  - % balanced substances
- Element distribution bar chart (SVG/HTML):
  - X-axis: Fire, Water, Air, Earth
  - Y-axis: Count
  - Hover: show percentage
- Distance histogram (SVG/HTML):
  - X-axis: 0-1, 1-2, 2-4, 4+ buckets
  - Y-axis: Count
  - Hover: show percentage
- Per-element stats table
- Optional: Time series line chart (date vs. avg distance)

**Data Flow**:
1. Get all `AnalysisRecord` from history
2. Apply user filters
3. Call `computeGlobalAnalytics(records, options)`
4. Render charts using simple SVG rectangles and labels (no external chart library)

### Accessibility & UX Enhancements

**ARIA Labels**: All interactive elements include proper `aria-label` and `role` attributes.

**Keyboard Navigation**:
- Tab through chart elements
- Each bar/bucket has accessible label with numeric data
- Command palette integration for quick access to new panels

**Shareable URLs**:
- Extend `src/lib/urlParams.ts` to encode:
  - Active tab
  - Selected system
  - Selected dataset (where applicable)
- Format: `?tab=workstation&subtab=validation&system=abjad&dataset=gt-metals`

## Storage Schema

### localStorage Keys

```
jabir_datasets          - NameDataset[] (existing, extended with groundTruthData)
jabir_validation_runs   - ValidationRun[]
jabir_experiment_configs - ExperimentConfig[]
jabir_experiment_results - ExperimentResult[]
```

## Export Formats

### Validation Metrics (Markdown)
```markdown
# Validation Metrics: [Run Name]

**System:** [System Name]
**Sample Size:** X

## Overall Performance
- **Accuracy:** XX.X%
- **Macro F1:** XX.X%

## Per-Element Metrics
| Element | Precision | Recall |
|---------|-----------|--------|
| Fire    | XX.X%     | XX.X%  |
| Water   | XX.X%     | XX.X%  |
| Air     | XX.X%     | XX.X%  |
| Earth   | XX.X%     | XX.X%  |

## Confusion Matrix
|        | Fire | Water | Air | Earth |
|--------|------|-------|-----|-------|
| Fire   | X    | X     | X   | X     |
| Water  | X    | X     | X   | X     |
| Air    | X    | X     | X   | X     |
| Earth  | X    | X     | X   | X     |

## Numeric Errors
- **Mean Absolute Error (Hot/Cold):** X.XXX
- **Mean Absolute Error (Wet/Dry):** X.XXX
```

### Experiment Results (Markdown)
```markdown
# Experiment Results

**Run ID:** run-XXXXX
**Started:** [DateTime]
**Finished:** [DateTime]

## Performance Summary
| System-Dataset | Sample Size | Accuracy/Balance | Macro F1/Distance |
|----------------|-------------|------------------|-------------------|
| abjad-metals   | 50          | 82.0%            | 79.5%             |
| jabir-metals   | 50          | 75.0%            | 72.3%             |

## Notes
- [Any warnings or issues]
```

### Experiment Results (CSV)
```csv
System-Dataset,Sample Size,Metric Type,Value1,Value2
abjad-metals,50,Accuracy,0.8200,0.7950
jabir-metals,50,Accuracy,0.7500,0.7230
```

## Integration with Existing Systems

### Hypothesis Lab Integration
- Validation results can be tagged and linked to hypotheses
- Experiment results automatically generate insights for HypothesisLabPanel

### Protocol Runner Integration
- Research protocols can include validation steps
- Validation runs can be associated with protocol executions

### Learning Mode Integration
- Validation metrics used as examples in teaching modules
- Quiz questions can reference confusion matrix patterns

## Testing Strategy

### Unit Tests

**validationEngine.test.ts**:
- Empty datasets
- Perfect classification (accuracy = 1.0)
- All-wrong classification (accuracy = 0.0)
- Mixed classification with known confusion patterns
- Numeric MAE calculation

**experimentEngine.test.ts**:
- Single system, single dataset
- Multiple systems, ground truth dataset
- Multiple systems, raw dataset
- Error handling (missing dataset, API failures)

**globalAnalyticsEngine.test.ts**:
- Empty history
- Single-element history
- Multi-element with known distribution
- Histogram bucket assignment
- Time series aggregation

### Integration Tests

- Full validation run: dataset → API calls → metrics → save
- Full experiment run: config → multiple analyses → results table
- Analytics with filters: system filter, date range filter
- Export functions: JSON, Markdown, CSV output validation

## Performance Considerations

**Experiment Execution**:
- Experiments may involve 50-200+ API calls
- Show progress indicator during execution
- Consider batching with small delays to avoid overwhelming API
- Store intermediate results for resilience

**Analytics Computation**:
- Filter records before analytics computation
- Time series data optional (computationally intensive)
- Limit history size if performance degrades (e.g., last 1000 analyses)

**Storage**:
- localStorage has ~5-10MB limit
- Validation runs and experiment results can grow large
- Implement cleanup/archival for old runs if needed

## Future Enhancements

- **Statistical Significance Testing**: Add chi-square or McNemar tests for system comparisons
- **Cross-Validation**: K-fold cross-validation for more robust metrics
- **ROC Curves**: For binary classification scenarios
- **Export to R/Python**: Generate script snippets for external analysis
- **Collaborative Ground Truth**: Share and import ground truth datasets between users

## API Reference

### Validation Engine

```typescript
// Compute metrics
const metrics = computeValidationMetrics(groundTruth, predictions);

// Summarize
const summary = summarizeValidation(metrics);

// Export
const json = exportMetricsAsJSON(metrics);
const md = exportMetricsAsMarkdown(metrics, "Run Name", "System Name");
```

### Experiment Engine

```typescript
// Create config
const config: ExperimentConfig = {
  id: "exp-" + Date.now(),
  name: "System Comparison: Metals",
  kind: "system_comparison",
  systemIds: ["abjad", "jabir_v1"],
  datasetIds: ["metals-gt"],
  metrics: ["accuracy", "macroF1"],
  createdAt: new Date().toISOString(),
};

// Run
const result = await runExperiment(config);

// Export
const md = buildPublicationTable(result, systems);
const csv = exportExperimentAsCSV(result);

// Save
saveExperimentConfig(config);
saveExperimentResult(result);
```

### Global Analytics Engine

```typescript
// Compute
const analytics = computeGlobalAnalytics(records, {
  systemFilter: "abjad",
  timeRangeStart: "2024-01-01T00:00:00Z",
  timeRangeEnd: "2024-12-31T23:59:59Z",
});

// Summarize
const summary = generateAnalyticsSummary(analytics);

// Access data
console.log(analytics.elementDistribution);
console.log(analytics.distanceHistogram);
console.log(analytics.perElementStats);
```

## Changelog

### v2.0.0 - Professional Research Suite

**New Modules**:
- `validation.ts` (types)
- `validationEngine.ts`
- `experimentEngine.ts`
- `globalAnalyticsEngine.ts`

**Extended Modules**:
- `api.ts` - Added groundTruthData to NameDataset
- `datasets.ts` - Added ground truth helpers

**New Components** (planned):
- `ValidationPanel.tsx`
- `ExperimentDesignerPanel.tsx`
- `GlobalAnalyticsPanel.tsx`

**Documentation**:
- `PROFESSIONAL_RESEARCH_SUITE_OVERVIEW.md`
- `PROFESSIONAL_RESEARCH_SUITE_IMPLEMENTATION.md` (this file)
- Updated `UPGRADE_SUMMARY.md`
- Updated `INTELLIGENT_ASSISTANT_OVERVIEW.md`

## Support & Maintenance

**Contact**: This is a research tool. For questions about the Jabirian theory or historical context, consult academic sources on medieval Islamic alchemy.

**Contributing**: The codebase follows strict TypeScript typing and functional patterns. All new features must include comprehensive type definitions and error handling.

**License**: See LICENSE file in repository root.
