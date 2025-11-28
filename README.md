# Jabir Letter Lab - مختبر ميزان الحروف

A web interface for analyzing Arabic substance names using traditional Jabirian alchemical letter balance theory.

## Overview

This Spark application provides a modern frontend for the `mawazin-lab` Python API, allowing users to analyze Arabic text through various letter-numeral systems and evaluate their alchemical properties according to Jabir ibn Hayyan's theories.

## Features

- **Dynamic Letter System Loading**: Automatically fetches available analysis systems from the backend
- **RTL Arabic Support**: Proper right-to-left text input and display for Arabic substance names
- **Comprehensive Results**: Displays dominant elements, nature qualities, balance assessments, and element distributions
- **Accessible Interface**: Full keyboard navigation and ARIA labels
- **Error Handling**: Graceful degradation with helpful error messages and retry functionality

## Prerequisites

- The `mawazin-lab` Python API must be running (default: `http://localhost:8000`)
- Node.js and npm (handled by Spark environment)

## Configuration

The API base URL can be configured via environment variable:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

Copy `.env.example` to `.env` and adjust the URL if your API runs on a different host/port.

## API Integration

This app connects to the following endpoints:

- `GET /health` - Health check
- `GET /api/letter-systems` - Fetch available letter systems
- `POST /api/letter-balance` - Analyze substance (body: `{ name: string, system: string }`)

## Technology Stack

- React 19 + TypeScript (strict mode)
- Shadcn UI components
- Tailwind CSS
- Lucide React icons
- Amiri font for Arabic typography
- Inter font for Latin text

## Development

The app follows Spark template conventions:
- Main component: `src/App.tsx`
- API client: `src/api/jabirClient.ts`
- Types: `src/types/api.ts`
- Custom hooks: `src/hooks/useLetterSystems.ts`
- Components: `src/components/`

## Design Philosophy

The interface adopts warm earth tones reminiscent of ancient manuscripts, with amber, brown, and gold colors that evoke scholarly alchemical traditions while maintaining modern web accessibility standards.

## License

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
