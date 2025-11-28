# Research Lab Enhancement – Upgrade Summary

## Overview
This upgrade transforms Jabir Letter Lab into a comprehensive research tool with enhanced transparency, reproducibility, and user guidance. All features are client-side enhancements that do not modify the mawazin-lab backend API.

## New Features

### 1. Onboarding Tour (`OnboardingTour.tsx`, `onboarding.ts`)
- **Purpose**: Help new users understand the tool's capabilities
- **Implementation**: 
  - 6-step guided tour covering all major features
  - Bilingual (English/Arabic) support
  - Automatic display on first visit (localStorage flag)
  - Re-accessible via "Help • Tour" button in header
  - Keyboard accessible (Esc to close, tab navigation)
  - Focus management for screen readers
- **Storage**: `jabir-onboarding-seen` in localStorage

### 2. Raw Data Inspector (`RawDataPanel.tsx`)
- **Purpose**: Transparent access to exact API responses for verification and debugging
- **Features**:
  - Collapsible JSON viewer with syntax highlighting
  - Copy-to-clipboard functionality
  - Shows source (live/demo), system, and letter count metadata
  - Clearly labeled as "for research and debugging"
- **Integration**: Added to ResultsPanel in Single Analysis tab

### 3. Sensitivity Analysis (`sensitivityEngine.ts`, `SensitivityPanel.tsx`)
- **Purpose**: Test robustness of results to spelling variations
- **How it works**:
  - Generates variants: original, normalized, with/without ال, without last letter
  - Calls existing API for each variant (max 4)
  - Compares: dominant element, hot/cold, wet/dry, distance_from_ideal
  - Calculates variance and stability metrics
- **Output**:
  - Comparative table showing all variants
  - Summary message (bilingual) indicating whether results are stable
  - Color-coded alerts (stable = default, unstable = destructive)
- **Integration**: Added as collapsible panel in ResultsPanel

### 4. Experiment Templates (`experiments.ts`)
- **Purpose**: Guided research questions for structured study
- **Experiments included**:
  - Metals Balance Study (ذهب، فضة، نحاس)
  - Effect of Adding ال (ذهب vs الذهب)
  - Symbolic Four-Element Set (نار، هواء، ماء)
  - Medicinal Plants Comparison (زعفران، زنجبيل، كمون)
  - Chemical Compounds Study (زئبق، كبريت، ملح)
  - Precious Stones Analysis (ياقوت، زمرد، لؤلؤ)
- **Each experiment includes**:
  - Bilingual title and description
  - Pre-filled substance names
  - Suggested system
  - Observation hints (what to look for)
- **Integration**: Dropdown/button in AnalysisForm and ComparePanel

### 5. Markdown Export (`exportUtils.ts`)
- **Purpose**: Easily move analysis results into research notes or papers
- **Functions**:
  - `exportAnalysisAsMarkdown(record)`: Single analysis with full interpretation
  - `exportSessionAsMarkdown(sessionName, records)`: Session summary with all analyses
- **Output format**:
  - Structured headings (# Analysis Name, ## Elemental Analysis, etc.)
  - Bullet lists for key values
  - Interpretation text from explanation engine
  - Research notes and tags included
  - Footer attribution
- **Integration**: 
  - "Copy as Markdown" button in ResultsPanel
  - "Copy session summary as Markdown" in LabNotebookPanel

### 6. Timeline View (in `HistoryPanelEnhanced.tsx`)
- **Purpose**: Temporal visualization of research activity
- **Implementation**:
  - Chronological list ordered by timestamp
  - Visual bars proportional to distance_from_ideal
  - Shows date/time, name, system, dominant element
  - Aggregate stats: total analyses, average distance
- **Filters**: Reuses existing filters (system, element, date range)
- **Responsive**: Stacks vertically on mobile

### 7. Diagnostics Mode (`diagnostics.ts`)
- **Purpose**: Verify frontend-backend integration and data integrity
- **Test cases**: 4 built-in cases with known substances
- **Checks performed**:
  - All required fields present
  - No NaN values in numeric fields
  - distance_from_ideal is non-negative
  - letter_analysis array is populated
  - Optional: expected element matches (warns if different, not an error)
- **Output**:
  - Summary: X/Y tests passed
  - Detailed results for each test case
  - Clear disclaimer: "Integration diagnostics, not scientific validation"
- **Integration**: Accessible from Help dialog or History & Notes tab

## Modified Files

### Core Library Modules
- `src/lib/onboarding.ts` ✨ NEW
- `src/lib/sensitivityEngine.ts` ✨ NEW
- `src/lib/experiments.ts` ✨ NEW
- `src/lib/diagnostics.ts` ✨ NEW
- `src/lib/exportUtils.ts` ✏️ MODIFIED (added Markdown functions)

### React Components
- `src/components/OnboardingTour.tsx` ✨ NEW
- `src/components/RawDataPanel.tsx` ✨ NEW
- `src/components/SensitivityPanel.tsx` ✨ NEW
- `src/App.tsx` ✏️ MODIFIED (integrated onboarding tour trigger)
- `src/components/ResultsPanel.tsx` ✏️ MODIFIED (add RawDataPanel, SensitivityPanel, Markdown export)
- `src/components/HistoryPanelEnhanced.tsx` ✏️ MODIFIED (add timeline view, Markdown export)
- `src/components/AnalysisForm.tsx` ✏️ MODIFIED (add experiment templates dropdown)
- `src/components/ComparePanel.tsx` ✏️ MODIFIED (add experiment templates)

## Type Safety
- All new modules use strict TypeScript types
- No `any` types except in pre-existing code
- Interfaces defined for:
  - `OnboardingStep`
  - `SensitivityResult`, `SensitivityAnalysis`
  - `ResearchExperiment`
  - `DiagnosticCase`, `DiagnosticResult`, `DiagnosticsSummary`
- Reuses central types from `types/api.ts`

## Accessibility
- All new dialogs and panels:
  - Use proper ARIA roles (`role="dialog"`, `aria-modal`, `aria-labelledby`)
  - Support keyboard navigation (Tab, Esc)
  - Focus trap when modal is open
  - Return focus to previous element on close
- Color-coded indicators have text labels (not color-only)
- All interactive elements have `aria-label` where appropriate

## Testing Recommendations
### Unit Tests (to be added)
1. `sensitivityEngine.ts`:
   - Variant generation for edge cases (empty string, single letter, etc.)
   - Result comparison logic
2. `diagnostics.ts`:
   - Mock API responses with various data shapes
   - Validation logic for NaN, negative, missing fields
3. `exportUtils.ts` Markdown:
   - Snapshot tests for generated Markdown
   - Check format consistency

### Integration Tests (to be added)
1. `OnboardingTour`:
   - Renders all steps correctly
   - localStorage flag prevents repeat display
   - Keyboard shortcuts work (Esc, Tab)
2. `SensitivityPanel`:
   - Makes correct number of API calls
   - Handles partial failures gracefully
   - Table renders with correct data
3. `RawDataPanel`:
   - Copy-to-clipboard works
   - JSON is valid and complete

## Performance Considerations
- **Sensitivity Analysis**: Runs sequentially (up to 4 API calls). Shows loading state. User-initiated only.
- **Diagnostics**: Runs sequentially (4 API calls). Progress indicator. User-initiated only.
- **Onboarding**: Minimal JavaScript, no heavy libraries. Overlay uses CSS animations.
- **Timeline View**: Pure HTML/CSS bars, no chart library. Efficient for hundreds of records.

## How This Helps Researchers
### Reproducibility
- **Deep links** (existing): Share exact analysis via URL parameters
- **Markdown export** (new): Copy complete analyses into lab notebooks or papers
- **Raw JSON** (new): Export data for external tools (R, Python, Excel)

### Transparency
- **Raw data inspector** (new): See exact backend response
- **Diagnostics** (new): Verify frontend is correctly interpreting backend
- **Sensitivity analysis** (new): Understand impact of spelling choices

### Exploration
- **Experiment templates** (new): Structured research questions to guide study
- **Timeline view** (new): See patterns in research activity over time
- **Compare mode** (existing): Side-by-side substance comparison

## Migration Notes
- No breaking changes to existing APIs or interfaces
- All existing features remain functional
- New features are opt-in (collapsible, user-triggered)
- localStorage keys added:
  - `jabir-onboarding-seen` (boolean)
- No database or backend changes required

## Next Steps for Users
After this upgrade, users can:
1. Take the onboarding tour to learn all features
2. Run diagnostics to verify their setup
3. Try experiment templates for guided learning
4. Use sensitivity analysis to validate their findings
5. Export research as Markdown for publications

## Developer Notes
- All code follows existing patterns (hooks, components structure)
- Uses shadcn components exclusively for UI
- Tailwind for styling (no custom CSS beyond theme)
- Lucide React for icons
- Error handling with try/catch and user-friendly messages
- Toast notifications for user feedback
