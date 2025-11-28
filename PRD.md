# Planning Guide

A web interface for the Jabir Letter Lab (مختبر ميزان الحروف) that analyzes Arabic substance names using traditional alchemical letter balance systems by querying a Python backend API. Now expanded into a comprehensive research console with multiple workflows, history tracking, comparison tools, and export capabilities.

**Experience Qualities**:
1. **Scholarly** - The interface should feel academic and precise, befitting ancient alchemical knowledge with clear typography and structured information display.
2. **Accessible** - Full RTL support for Arabic text input and display, proper semantic HTML, and keyboard navigation throughout.
3. **Responsive** - Immediate feedback on interactions with clear loading states and graceful error handling that guides users toward resolution.

**Complexity Level**: Complex Application (advanced functionality, multiple features with rich state)
- Multi-workflow research tool with tabbed interface, persistent history, comparison engine, notes system, and data export - all with proper state management and client-side persistence.

## Essential Features

### Tabbed Workflow Navigation
- **Functionality**: Three distinct modes accessed via accessible tab navigation
- **Purpose**: Progressive disclosure of complexity for different research needs
- **Trigger**: User clicks tab buttons or uses keyboard arrow keys
- **Progression**: Tab click → Content switches → Previous tab content hidden → New tab content revealed → Focus managed
- **Success criteria**: All tabs keyboard-accessible, ARIA roles correct, smooth transitions, active tab clearly indicated

### Dynamic Letter System Loading
- **Functionality**: Fetches available letter systems from backend API and populates dropdown
- **Purpose**: Ensures frontend always displays current systems without hardcoding
- **Trigger**: Component mount (useEffect on first render)
- **Progression**: Mount → API call to /api/letter-systems → Parse response → Populate select options → Enable form
- **Success criteria**: Dropdown shows all systems from API; fallback message if API fails

### Single Substance Analysis Form
- **Functionality**: Accepts Arabic substance name and selected system, submits to backend for analysis
- **Purpose**: Primary interaction point for users to analyze substance letter balances
- **Trigger**: User enters text, selects system, clicks submit button
- **Progression**: Input validation → POST to /api/letter-balance → Show loading state → Add to history → Display results or error → Show toast
- **Success criteria**: Form submits correctly, shows loading spinner, handles both success and error responses with clear messaging, automatically saves to history

### Results Display Panel
- **Functionality**: Renders structured analysis results including dominant element, numeric values, nature qualities, and balance assessment
- **Purpose**: Present complex alchemical data in organized, scannable format
- **Progression**: Receive response → Parse JSON → Render sections (Overview, Nature, Balance, Distribution) → Allow new analysis
- **Success criteria**: All response fields displayed clearly; proper formatting for numeric/text values; element distribution shown as readable list; reusable in history view

### Comparison Mode (Compare Tab)
- **Functionality**: Analyze and compare 2-3 substances simultaneously with side-by-side results
- **Purpose**: Enable researchers to study relative properties and relationships between substances
- **Trigger**: Switch to Compare tab, fill substance slots, click Analyze
- **Progression**: Fill slots → Analyze each → Display comparison table → Generate scatter plot → Enable visual comparison
- **Success criteria**: Up to 3 substances analyzed, table shows all key values, scatter plot accurately positions substances, independent system selection works

### Analysis History & Notes (History Tab)
- **Functionality**: Persistent record of all analyses with timestamp, notes, and tags
- **Purpose**: Build a research log for ongoing alchemical studies
- **Trigger**: Analyses auto-save on completion; user switches to History tab to view/edit
- **Progression**: Analysis completes → Auto-add to history → Save to localStorage → User views list → Selects record → Edits notes/tags → Auto-saves on blur
- **Success criteria**: All analyses appear in history, persists across sessions, notes editable, tags parseable, maximum 50 records maintained

### Export Functionality
- **Functionality**: Export analysis history as JSON or CSV to clipboard
- **Purpose**: Enable external analysis in spreadsheet or programming tools
- **Trigger**: User clicks Export dropdown in History tab, selects format
- **Progression**: Click export → Format data (JSON/CSV) → Copy to clipboard → Show success toast
- **Success criteria**: Valid JSON structure, properly formatted CSV with headers, clipboard API works, error handling for unsupported browsers

### Toast Notification System
- **Functionality**: Non-intrusive notifications for actions and errors
- **Purpose**: Immediate feedback without blocking interface
- **Trigger**: Analysis complete, export success/failure, API errors
- **Progression**: Trigger event → Create toast → Display with animation → Auto-dismiss after 4s → User can dismiss manually
- **Success criteria**: Accessible (ARIA live region), appropriate icons/colors, readable text, non-blocking position, stackable for multiple toasts

### Help & Documentation Modal
- **Functionality**: In-app guide explaining workflows, terminology, and usage
- **Purpose**: Onboard new users and provide reference for features
- **Trigger**: User clicks help icon in header
- **Progression**: Click help → Modal opens → User reads sections → Closes modal → Returns to workflow
- **Success criteria**: Bilingual content, covers all three tabs, explains key values, historical context, accessible modal

### Error Handling & Loading States
- **Functionality**: Manages async states and API failures gracefully
- **Purpose**: Maintain user confidence during network operations and guide recovery from errors
- **Trigger**: API calls (both GET and POST), network failures, validation errors
- **Progression**: Request start → Show loading indicator → Timeout/error → Display user-friendly message → Suggest action
- **Success criteria**: No blank screens during loading; errors show helpful messages; users can retry failed operations

## Edge Case Handling

- **Empty API Response**: Show fallback message "No letter systems available" with retry option
- **Network Timeout**: Display "Unable to connect to server. Please check that the API is running at localhost:8000"
- **Malformed Response**: Catch JSON parse errors and show generic "Unexpected response format" message
- **Empty Form Submission**: Use HTML5 required attribute and browser validation before API call
- **Concurrent Submissions**: Disable submit button while request is in-flight to prevent duplicate calls
- **History Overflow**: Automatically trim to 50 most recent records when adding new analysis
- **localStorage Full**: Catch QuotaExceededError and show warning that history cannot be saved
- **Clipboard API Unavailable**: Show error message that export requires modern browser
- **Comparison with Same Substance**: Allow (useful for comparing different systems on same substance)
- **Empty History**: Show friendly empty state with explanation
- **Invalid Tags**: Clean and filter empty/whitespace-only tags before saving

## Design Direction

The design should feel scholarly and timeless, evoking traditional manuscript aesthetics while maintaining modern web usability - a bridge between ancient alchemical wisdom and contemporary interfaces through restrained colors, clear hierarchy, and generous spacing that allows the complex data to breathe. The addition of multiple workflows should feel like opening different sections of a research notebook rather than switching between applications.

## Color Selection

Analogous (adjacent colors on the color wheel) - Warm earth tones reminiscent of aged parchment and traditional alchemy manuscripts, creating a scholarly atmosphere with browns, ambers, and muted golds that feel both serious and inviting.

- **Primary Color**: Deep amber/brown (oklch(0.35 0.08 60)) - Represents ancient knowledge and grounding, used for primary actions, active tabs, and headers
- **Secondary Colors**: Warm parchment (oklch(0.92 0.02 75)) for cards and panels; dark brown (oklch(0.25 0.05 55)) for strong text contrast
- **Accent Color**: Burnished gold (oklch(0.65 0.15 75)) for highlights, successful states, scatter plot points, and active elements
- **Foreground/Background Pairings**:
  * Background (Warm cream #F8F6F1 / oklch(0.97 0.01 75)): Dark brown text (#3A2F28 / oklch(0.25 0.05 55)) - Ratio 11.2:1 ✓
  * Card (Parchment #EBE7DD / oklch(0.92 0.02 75)): Dark brown text (#3A2F28) - Ratio 9.8:1 ✓
  * Primary (Deep Amber #5C4A36 / oklch(0.35 0.08 60)): Cream white text (#FFFDF8 / oklch(0.99 0.005 80)) - Ratio 8.5:1 ✓
  * Secondary (Light Sand #D9D1C3 / oklch(0.85 0.015 70)): Dark brown text (#3A2F28) - Ratio 7.2:1 ✓
  * Accent (Burnished Gold #B89F5F / oklch(0.65 0.15 75)): Dark brown text (#2A2118 / oklch(0.20 0.06 55)) - Ratio 5.1:1 ✓
  * Muted (Soft Taupe #CFC8BC / oklch(0.82 0.015 68)): Medium brown text (#5C4A36) - Ratio 4.6:1 ✓

## Font Selection

Typography should evoke scholarly precision with excellent Arabic script support - a clean geometric sans-serif for Latin text paired with a robust Arabic typeface that honors traditional calligraphic forms while maintaining digital clarity.

- **Typographic Hierarchy**:
  * H1 (App Title Arabic): Amiri Bold / 32px / normal letter spacing / line-height 1.4
  * H1 (App Title English): Inter SemiBold / 20px / tight letter spacing / line-height 1.2
  * H2 (Section Headers, Tab Labels): Inter SemiBold / 18px / normal letter spacing / line-height 1.3
  * H3 (Subsection, Card Titles): Inter Medium / 16px / normal letter spacing / line-height 1.3
  * Body (Results, Labels, History List): Inter Regular / 15px / normal letter spacing / line-height 1.5
  * Input Text: Inter Regular / 15px / normal spacing / line-height 1.4
  * Caption (Descriptions, Timestamps): Inter Regular / 13px / normal spacing / line-height 1.4
  * Mono (Numeric Values, IDs): JetBrains Mono / 14px / tabular numbers

## Animations

Animations should be subtle and purposeful, reinforcing the sense of thoughtful calculation - gentle fades for state transitions and measured movements that suggest the deliberate process of alchemical analysis without frivolity.

- **Purposeful Meaning**: Fade-in for results panel suggests revelation of hidden knowledge; button press feedback provides tactile confirmation; loading spinner rotation conveys ongoing calculation; tab transitions show spatial relationship; toast slide-in from top catches attention without blocking
- **Hierarchy of Movement**: 
  * Results panel fades in (300ms) as primary focus
  * Tab transitions (200ms) show content switching clearly
  * Form inputs have subtle focus transitions (150ms)
  * Error messages slide in gently (200ms) to catch attention without alarming
  * Toast notifications slide from top (300ms) with bounce easing
  * Scatter plot points fade in sequentially (100ms stagger) for visual interest

## Component Selection

- **Components**:
  * Card (shadcn) - Main container for forms, results, comparisons, and history with subtle shadow and border
  * Button (shadcn) - Submit buttons, tab buttons, export actions with primary/outline/destructive variants, loading states, disabled state support
  * Input (shadcn) - Text input for substance name with RTL support via dir attribute
  * Textarea (shadcn) - Multi-line notes editor
  * Select (shadcn) - Dropdown for letter systems with proper keyboard navigation
  * Label (shadcn) - Accessible labels for all form fields
  * Alert (shadcn) - Error messages with destructive variant
  * AlertDialog (shadcn) - Confirmation dialog for clearing history
  * Dialog (shadcn) - Help modal with scrollable content
  * DropdownMenu (shadcn) - Export format selection
  * Separator (shadcn) - Visual dividers between result sections
  * Badge (shadcn) - Display element distribution items, status indicators, record counts, source badges
  * Skeleton (shadcn) - Loading placeholder for results panel
  * Tabs (custom) - Simple accessible tab implementation with role="tablist"
  * Toast (custom) - Lightweight notification component with auto-dismiss
  
- **Customizations**:
  * Results panel grid layout (existing component) for structured data display
  * Comparison table (custom) with responsive design
  * Scatter plot (custom HTML/CSS) for visual comparison
  * History list (custom) with clickable records and inline notes editor
  * Export utilities (custom) for JSON/CSV generation and clipboard operations
  * API client module (src/api/jabirClient.ts) with typed methods
  * Custom hooks: useLetterSystems, useAnalysisHistory, useToast
  
- **States**:
  * Button: Hover with background darken, active with scale press, disabled with reduced opacity, loading with spinner icon
  * Input: Focus with accent border and subtle glow, error state with destructive border, RTL text alignment
  * Textarea: Resizable with min-height, focus states match input
  * Select: Expanded with smooth dropdown animation, hover on options, selected state highlighted
  * Tab: Active with bold text and bottom border, inactive with muted text, hover brightens, keyboard focus ring
  * Toast: Slide-in from top, fade-out on dismiss, hover pauses auto-dismiss timer
  * Form: Pristine (enabled), submitting (disabled with loading), error (shows alert), success (shows results + toast)
  * History Record: Default, hover (background tint), selected (border + background change)

- **Icon Selection**:
  * FlaskConical (lucide-react) - Header icon representing laboratory/alchemy
  * Beaker (lucide-react) - Single Analysis tab icon
  * GitCompare (lucide-react) - Compare tab icon
  * History (lucide-react) - History & Notes tab icon
  * HelpCircle (lucide-react) - Help modal trigger
  * Loader2 (lucide-react) - Loading spinner for async operations
  * AlertCircle (lucide-react) - Error state indicators
  * CheckCircle2 (lucide-react) - Success confirmations
  * RefreshCw (lucide-react) - Retry actions
  * Download (lucide-react) - Export dropdown trigger
  * Trash2 (lucide-react) - Clear history action
  * FileText (lucide-react) - Empty history state
  * Flame, Wind, Droplet, Mountain (lucide-react) - Element icons
  * Info (lucide-react) - Info toast icon
  * X (lucide-react) - Close/dismiss actions

- **Spacing**:
  * Container padding: p-6 (1.5rem)
  * Section gaps: gap-6 (1.5rem)
  * Form field gaps: gap-4 (1rem)
  * Card spacing: p-6
  * Header margin: mb-8 (2rem)
  * Result sections: space-y-4 (1rem between items)
  * Tab bar: gap-2 (0.5rem between tabs)
  * Toast container: top-4 right-4, space-y-2 between toasts
  * History records: space-y-2 (0.5rem between cards)

- **Mobile**:
  * Single column layout at all breakpoints for simplicity
  * Tabs remain horizontal with text abbreviated on smallest screens
  * Form width: max-w-2xl centered on desktop, full width with padding on mobile
  * Touch-friendly button sizing (min-h-12)
  * Readable text sizes maintained (no shrinking below 15px body)
  * Results panel stacks vertically naturally due to grid-cols-1 sm:grid-cols-2 pattern
  * Comparison table scrolls horizontally on mobile
  * History list remains vertical, easy to scan
  * Toast notifications remain top-right but with smaller width on mobile
  * Help modal becomes full-screen on mobile
