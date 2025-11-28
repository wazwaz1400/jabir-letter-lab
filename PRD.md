# Planning Guide

A web interface for the Jabir Letter Lab (مختبر ميزان الحروف) that analyzes Arabic substance names using traditional alchemical letter balance systems by querying a Python backend API.

**Experience Qualities**:
1. **Scholarly** - The interface should feel academic and precise, befitting ancient alchemical knowledge with clear typography and structured information display.
2. **Accessible** - Full RTL support for Arabic text input and display, proper semantic HTML, and keyboard navigation throughout.
3. **Responsive** - Immediate feedback on interactions with clear loading states and graceful error handling that guides users toward resolution.

**Complexity Level**: Light Application (multiple features with basic state)
- Single-purpose tool with form input, API integration, dynamic data loading, and structured results display with proper state management for loading/error scenarios.

## Essential Features

### Dynamic Letter System Loading
- **Functionality**: Fetches available letter systems from backend API and populates dropdown
- **Purpose**: Ensures frontend always displays current systems without hardcoding
- **Trigger**: Component mount (useEffect on first render)
- **Progression**: Mount → API call to /api/letter-systems → Parse response → Populate select options → Enable form
- **Success criteria**: Dropdown shows all systems from API; fallback message if API fails

### Substance Analysis Form
- **Functionality**: Accepts Arabic substance name and selected system, submits to backend for analysis
- **Purpose**: Primary interaction point for users to analyze substance letter balances
- **Trigger**: User enters text, selects system, clicks submit button
- **Progression**: Input validation → POST to /api/letter-balance → Show loading state → Display results or error
- **Success criteria**: Form submits correctly, shows loading spinner, handles both success and error responses with clear messaging

### Results Display Panel
- **Functionality**: Renders structured analysis results including dominant element, numeric values, nature qualities, and balance assessment
- **Purpose**: Present complex alchemical data in organized, scannable format
- **Trigger**: Successful API response from analysis submission
- **Progression**: Receive response → Parse JSON → Render sections (Overview, Nature, Balance, Distribution) → Allow new analysis
- **Success criteria**: All response fields displayed clearly; proper formatting for numeric/text values; element distribution shown as readable list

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

## Design Direction

The design should feel scholarly and timeless, evoking traditional manuscript aesthetics while maintaining modern web usability - a bridge between ancient alchemical wisdom and contemporary interfaces through restrained colors, clear hierarchy, and generous spacing that allows the complex data to breathe.

## Color Selection

Analogous (adjacent colors on the color wheel) - Warm earth tones reminiscent of aged parchment and traditional alchemy manuscripts, creating a scholarly atmosphere with browns, ambers, and muted golds that feel both serious and inviting.

- **Primary Color**: Deep amber/brown (oklch(0.35 0.08 60)) - Represents ancient knowledge and grounding, used for primary actions and headers
- **Secondary Colors**: Warm parchment (oklch(0.92 0.02 75)) for cards and panels; dark brown (oklch(0.25 0.05 55)) for strong text contrast
- **Accent Color**: Burnished gold (oklch(0.65 0.15 75)) for highlights and successful states, drawing attention without overwhelming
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
  * H2 (Section Headers): Inter SemiBold / 18px / normal letter spacing / line-height 1.3
  * H3 (Subsection): Inter Medium / 16px / normal letter spacing / line-height 1.3
  * Body (Results, Labels): Inter Regular / 15px / normal letter spacing / line-height 1.5
  * Input Text: Inter Regular / 15px / normal spacing / line-height 1.4
  * Caption (Descriptions): Inter Regular / 13px / normal spacing / line-height 1.4

## Animations

Animations should be subtle and purposeful, reinforcing the sense of thoughtful calculation - gentle fades for state transitions and measured movements that suggest the deliberate process of alchemical analysis without frivolity.

- **Purposeful Meaning**: Fade-in for results panel suggests revelation of hidden knowledge; button press feedback provides tactile confirmation; loading spinner rotation conveys ongoing calculation
- **Hierarchy of Movement**: Results panel fades in (300ms) as primary focus; form inputs have subtle focus transitions (150ms); error messages slide in gently (200ms) to catch attention without alarming

## Component Selection

- **Components**:
  * Card (shadcn) - Main container for form and results with subtle shadow and border
  * Button (shadcn) - Submit button with primary variant, loading state, disabled state support
  * Input (shadcn) - Text input for substance name with RTL support via dir attribute
  * Select (shadcn) - Dropdown for letter systems with proper keyboard navigation
  * Label (shadcn) - Accessible labels for all form fields
  * Alert (shadcn) - Error messages with destructive variant
  * Separator (shadcn) - Visual dividers between result sections
  * Badge (shadcn) - Display element distribution items and status indicators
  * Skeleton (shadcn) - Loading placeholder for results panel
  
- **Customizations**:
  * Results panel grid layout (custom component) for structured data display
  * API client module (src/api/jabirClient.ts) with typed methods
  * Custom hook for letter systems fetching with caching
  
- **States**:
  * Button: Hover with background darken, active with scale press, disabled with reduced opacity, loading with spinner icon
  * Input: Focus with accent border and subtle glow, error state with destructive border, RTL text alignment
  * Select: Expanded with smooth dropdown animation, hover on options, selected state highlighted
  * Form: Pristine (enabled), submitting (disabled with loading), error (shows alert), success (shows results)

- **Icon Selection**:
  * FlaskConical (lucide-react) - Header icon representing laboratory/alchemy
  * Loader2 (lucide-react) - Loading spinner for async operations
  * AlertCircle (lucide-react) - Error state indicators
  * CheckCircle2 (lucide-react) - Success confirmations
  * RefreshCw (lucide-react) - Retry actions

- **Spacing**:
  * Container padding: p-6 (1.5rem)
  * Section gaps: gap-6 (1.5rem)
  * Form field gaps: gap-4 (1rem)
  * Card spacing: p-6
  * Header margin: mb-8 (2rem)
  * Result sections: space-y-4 (1rem between items)

- **Mobile**:
  * Single column layout at all breakpoints for simplicity
  * Form width: max-w-2xl centered on desktop, full width with padding on mobile
  * Touch-friendly button sizing (min-h-12)
  * Readable text sizes maintained (no shrinking below 15px body)
  * Results panel stacks vertically naturally due to grid-cols-1 sm:grid-cols-2 pattern
