# Jabir Letter Lab - مختبر ميزان الحروف

A professional web interface for analyzing Arabic substance names using traditional Jabirian alchemical letter balance theory.

## Overview

This Spark application provides a production-ready frontend for the `mawazin-lab` Python API, allowing users to analyze Arabic text through various letter-numeral systems and evaluate their alchemical properties according to Jabir ibn Hayyan's historical theories.

**Important:** This is a computational reconstruction of historical alchemical theory for research and educational purposes. It should not be interpreted as physical or medical fact.

## Features

- ✅ **Dynamic Letter System Loading**: Automatically fetches available analysis systems from the backend
- ✅ **RTL Arabic Support**: Proper right-to-left text input and display for Arabic substance names  
- ✅ **Comprehensive Results**: Displays dominant elements, nature qualities, balance assessments, and element distributions with visual bar charts
- ✅ **Accessible Interface**: Full keyboard navigation, ARIA labels, semantic HTML, and screen reader support
- ✅ **Robust Error Handling**: Network errors, HTTP errors, timeouts, and validation errors with clear user feedback
- ✅ **Scientific Explainability**: Human-readable interpretations of numeric values in both English and Arabic
- ✅ **Type-Safe**: Strict TypeScript with comprehensive types for all API interactions
- ✅ **Production-Ready**: Complete test coverage for API client and main interaction flows

## Prerequisites

### Backend API
The `mawazin-lab` Python API must be running. Default expected location: `http://localhost:8000`

Expected endpoints:
- `GET /health` - Health check
- `GET /api/letter-systems` - Returns array of `{ id, name, description }`
- `POST /api/letter-balance` - Analyzes substance (body: `{ name: string, system: string }`)

### Development Environment
- Node.js 18+ (handled by Spark environment)
- npm or yarn

## Getting Started

### 1. Configure the API URL

Copy the environment template:
```bash
cp .env.example .env
```

Edit `.env` if your backend runs on a different host/port:
```bash
VITE_API_BASE_URL=http://localhost:8000
```

### 2. Install Dependencies (if needed)
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5000` (default Spark port).

### 4. Run Tests
```bash
npm test
```

Tests cover:
- API client success and error scenarios
- Network error handling
- HTTP error handling with backend `detail` messages
- Timeout handling

### 5. Build for Production
```bash
npm run build
```

## Project Structure

```
src/
├── api/
│   ├── jabirClient.ts         # API client with typed methods
│   └── jabirClient.test.ts    # Comprehensive API tests
├── components/
│   ├── AnalysisForm.tsx       # Form with validation and error handling
│   ├── ResultsPanel.tsx       # Results display with visualizations
│   └── ui/                    # Shadcn components
├── hooks/
│   └── useLetterSystems.ts    # Hook for loading letter systems
├── types/
│   └── api.ts                 # TypeScript interfaces for API
├── App.tsx                    # Main application component
└── index.css                  # Theme and styles
```

## API Client Architecture

The `jabirClient.ts` module provides a typed, robust API layer:

### Key Functions
- `getLetterSystems(): Promise<LetterSystem[]>` - Fetch available systems
- `analyzeSubstance(name: string, system: string): Promise<LetterBalanceResponse>` - Analyze substance
- `checkHealth(): Promise<HealthResponse>` - Health check

### Error Handling
All functions throw `JabirAPIError` with:
- Network errors (server unreachable)
- HTTP errors (4xx/5xx) with backend `detail` message
- Timeout errors (default 10s timeout)
- JSON parse errors

Example usage:
```typescript
try {
  const systems = await getLetterSystems();
} catch (err) {
  if (err instanceof JabirAPIError) {
    console.error(err.message, err.status, err.detail);
  }
}
```

## Component Architecture

### App.tsx
Main orchestrator that:
- Loads letter systems on mount
- Displays loading, error, and success states
- Handles Arabic (RTL) and English (LTR) content appropriately

### AnalysisForm.tsx
Form component with:
- Controlled inputs for substance name (RTL) and system selection
- Client-side validation (required, non-empty, Arabic character warning)
- Loading state with disabled controls
- Error display with retry capability

### ResultsPanel.tsx
Results display with:
- Overview metrics (dominant element, numeric values, letter count)
- Nature qualities with degree interpretation (e.g., "Hot in the second degree / حار في الدرجة الثانية")
- Balance assessment with distance from ideal explanation
- Element distribution bar chart
- Bilingual labels (English/Arabic)

## Accessibility

The interface follows WCAG 2.1 AA guidelines:
- ✅ Semantic HTML (`<main>`, `<header>`, `<section>`)
- ✅ ARIA labels on all interactive elements
- ✅ `role="alert"` on error messages
- ✅ Keyboard navigation (tab, enter, arrow keys)
- ✅ Color contrast ratios validated (4.5:1 minimum)
- ✅ `lang` and `dir` attributes for multilingual content

## Design System

### Color Palette
- **Background**: Warm cream (oklch(0.97 0.01 75))
- **Primary**: Deep amber/brown (oklch(0.35 0.08 60))
- **Accent**: Burnished gold (oklch(0.65 0.15 75))
- **Foreground**: Dark brown (oklch(0.25 0.05 55))

### Typography
- **Arabic**: Amiri (traditional calligraphic forms)
- **Latin**: Inter (geometric sans-serif)
- **Scale**: Harmonious size relationships with clear hierarchy

### Animations
- Subtle fades for results reveal (300ms)
- Button feedback (150ms)
- Loading spinners for async operations
- Smooth bar chart transitions

## Technology Stack

- **Framework**: React 19 + TypeScript (strict mode)
- **UI Components**: Shadcn v4
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Fonts**: Google Fonts (Amiri, Inter)
- **Testing**: Vitest with mocked fetch
- **Build**: Vite

## Testing

Run the test suite:
```bash
npm test
```

Test coverage includes:
- API client success scenarios
- Network failures
- HTTP error responses (4xx, 5xx)
- Timeout handling
- Error object structure

## Contributing

This is a Spark application. Key principles:
- Never implement letter-balance logic in the frontend
- All calculations come from the backend API
- Maintain strict TypeScript types
- Follow accessibility standards
- Test all API interactions

## Troubleshooting

### "Unable to connect to the API server"
- Ensure `mawazin-lab` backend is running
- Check `VITE_API_BASE_URL` in `.env`
- Verify no firewall blocks localhost:8000

### "No letter systems available"
- Backend may not be returning systems correctly
- Check backend logs for errors
- Test endpoint directly: `curl http://localhost:8000/api/letter-systems`

### "Request timeout after 10000ms"
- Backend may be slow or overloaded
- Check backend performance
- Timeout can be adjusted in `jabirClient.ts` (DEFAULT_TIMEOUT)

## License

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.

---

## Version 3.0 – Research Console Features

### New Workflows

The v3.0 upgrade transforms this into a comprehensive research console with three distinct workflows:

#### 1. Single Analysis (Enhanced Original)
- Original functionality preserved
- Now integrates with automatic history tracking
- Toast notifications for completed analyses
- Results automatically saved to history

#### 2. Compare Mode
- Analyze 2-3 substances simultaneously
- Side-by-side comparison table
- Visual scatter plot on Hot/Cold vs Moist/Dry axes
- Independent system selection per substance
- Quick-fill example buttons

#### 3. History & Notes
- All analyses automatically tracked
- Persistent storage in localStorage (max 50 records)
- Add multi-line research notes
- Tag analyses with keywords
- Export as JSON or CSV
- Copy to clipboard with one click

### Export Capabilities

From the History tab, export your research data:
- **JSON Format**: Complete data structure with all fields
- **CSV Format**: Spreadsheet-compatible table

Perfect for:
- External statistical analysis
- Research documentation
- Data archiving
- Spreadsheet manipulation

### Research Notes System

Enhance your analysis workflow:
- Add contextual notes to any analysis
- Tag with keywords for organization
- Auto-save on blur
- Full persistence across sessions
- Edit anytime from history

### Usage Examples

**Compare Workflow:**
1. Switch to Compare tab
2. Enter 2-3 substance names (e.g., ذهب, زئبق, كبريت)
3. Click "Analyze All"
4. Study comparison table and scatter plot

**History & Export:**
1. Go to History & Notes tab
2. Click any record to view details and add notes
3. Click Export → Copy as CSV
4. Paste into Excel/Google Sheets for further analysis

### Technical Details

**New Components:**
- `ComparePanel.tsx`: Comparison interface
- `HistoryPanel.tsx`: History list and notes editor
- `Toast.tsx`: Notification system

**New Hooks:**
- `useAnalysisHistory`: History management with localStorage
- `useToast`: Toast notification state

**New Utilities:**
- `lib/exportUtils.ts`: JSON/CSV generation and clipboard operations

**Storage:**
- History stored in localStorage as `jabir-analysis-history`
- Maximum 50 records (auto-trimmed on add)
- Survives browser restarts

See CHANGELOG.md for complete v3.0 feature list.
