# Changelog

All notable changes to the Jabir Letter Lab project are documented in this file.

## [3.0.0] - 2025 - Research Console Transformation

### Major Features Added

#### Multi-Workflow Tabbed Interface
- Added three distinct research modes accessible via tabs
- **Single Analysis**: Enhanced original workflow with history integration
- **Compare**: New side-by-side comparison of 2-3 substances
- **History & Notes**: Complete analysis history with research annotations

#### Analysis History System
- Automatic tracking of all analyses with timestamps
- Persistent storage in localStorage (max 50 records)
- Full result preservation including all calculated values
- Source tracking (Live API vs Demo Mode)
- Session-persistent data with auto-save

#### Research Notes & Tagging
- Multi-line notes editor for each analysis
- Comma-separated tags for categorization
- Auto-save on blur with manual save option
- Full persistence across sessions
- Editable at any time from history view

#### Comparison Tools
- Side-by-side analysis of 2-3 substances
- Comprehensive comparison table showing:
  - Dominant elements with color-coded icons
  - Hot/Cold and Moist/Dry values and interpretations
  - Distance from ideal balance
  - System and source information
- Visual scatter plot mapping substances on dual axes
- Independent system selection per substance
- Quick-fill example substances

#### Export Capabilities
- Export full history as JSON (complete data structure)
- Export history as CSV (spreadsheet-compatible)
- One-click copy to clipboard functionality
- Toast notifications for success/errors
- Client-side only processing (no backend required)

#### Notification System
- Custom toast notification component
- Success, error, and info message types
- Auto-dismiss with configurable duration
- Accessible ARIA live regions
- Non-intrusive fixed positioning

#### Help & Documentation
- In-app help modal with comprehensive guide
- Bilingual content (English + Arabic)
- Explains each tab and workflow
- Defines key terminology and values
- Historical context and research disclaimer

### Enhanced Features

#### Status Indicators
- Enhanced status badges with clearer visual distinction
- Shows backend connection status
- Displays current system
- Shows last analyzed substance
- Color-coded for quick recognition

#### User Experience
- Tab navigation with keyboard support
- Record count badges on History tab
- Visual feedback for all actions
- Smooth transitions between tabs
- Responsive design maintained across all new features

### Technical Architecture

#### New React Hooks
- `useAnalysisHistory`: Complete history management with localStorage
- `useToast`: Lightweight notification system

#### New Components
- `ComparePanel.tsx`: Full comparison interface (360+ lines)
- `HistoryPanel.tsx`: History list and notes editor (280+ lines)
- `Toast.tsx`: Accessible notification component

#### New Utilities
- `lib/exportUtils.ts`: JSON/CSV export with clipboard API

#### Updated Components
- `App.tsx`: Complete rewrite with tabbed navigation (300+ lines)
- `types/api.ts`: Added `AnalysisRecord` interface

### Developer Experience

#### Code Quality
- Maintained TypeScript strict mode compliance
- Added comprehensive JSDoc comments
- Consistent code style across new modules
- Proper error handling throughout

#### Testing
- Existing API tests still pass
- Export utilities testable in isolation
- History hook testable with mock storage

### Data & Storage

#### localStorage Schema
```typescript
{
  "jabir-analysis-history": AnalysisRecord[] // Max 50 records
}
```

#### History Record Structure
```typescript
interface AnalysisRecord {
  id: string;                    // Unique identifier
  timestamp: string;             // ISO 8601 format
  name: string;                  // Substance name
  systemId: string;              // Letter system ID
  result: LetterBalanceResponse; // Full analysis result
  source: 'live' | 'demo';       // Data source
  notes?: string;                // User notes
  tags?: string[];               // User tags
}
```

### Accessibility

#### Enhancements
- Tab navigation with proper ARIA roles
- Keyboard-accessible comparison controls
- Screen reader announcements for toasts
- Semantic HTML throughout new components
- Focus management in modals

### Performance

#### Optimizations
- Lazy rendering of inactive tabs
- Debounced auto-save for notes
- Efficient localStorage writes (trim to 50 records)
- Optimized scatter plot rendering

### Breaking Changes

**None** - Full backward compatibility maintained:
- Original single-analysis workflow preserved
- All existing components unchanged
- API contract untouched
- Demo mode continues to work
- No database or backend changes

### Migration Guide

**From v2.0 to v3.0:**
- No migration required
- History starts fresh (localStorage is new)
- Existing features work identically
- Users can ignore new tabs and use Single Analysis as before

### Files Added
```
src/
├── components/
│   ├── ComparePanel.tsx          # 360 lines
│   ├── HistoryPanel.tsx          # 280 lines
│   └── Toast.tsx                 # 60 lines
├── hooks/
│   ├── useAnalysisHistory.ts     # 100 lines
│   └── useToast.ts               # 30 lines
└── lib/
    └── exportUtils.ts            # 45 lines
```

### Files Modified
```
src/
├── App.tsx                       # 320 lines (was 130)
├── types/api.ts                  # Added AnalysisRecord interface
└── components/StatusBadge.tsx    # Minor enhancements
```

### Known Limitations

- History limited to 50 records (by design)
- localStorage-based (not synchronized across devices)
- No individual record deletion (only clear all)
- Comparison limited to 3 substances at once
- Export is clipboard-only (no direct file download)

### Future Enhancements

Potential improvements for future versions:
- Cloud sync for history across devices
- Advanced filtering/search in history
- Custom record limit configuration
- Batch analysis from CSV import
- Direct file download for exports
- More than 3-way comparison
- Chart visualizations in history view

---

## [2.0.0] - 2025 - Professional Upgrade

See UPGRADE_SUMMARY.md for full v2.0 changes:
- Demo mode with automatic fallback
- Enhanced two-column layout
- Visual data interpretation
- Comprehensive testing
- Full accessibility support

---

## [1.0.0] - 2025 - Initial Release

- Single substance analysis
- Arabic input with RTL support
- Integration with mawazin-lab backend API
- Letter system selection
- Results display with elemental breakdown
- Basic error handling

---

**Versioning**: This project follows [Semantic Versioning](https://semver.org/)
**Format**: Based on [Keep a Changelog](https://keepachangelog.com/)
