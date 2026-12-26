# Kanban Project Management MVP

A polished, client-rendered Kanban board built with Next.js and React. The application provides one focused project board with five editable columns and simple card management.

## Features

- Five fixed Kanban columns
- Editable column names
- Dummy project data on initial load
- Add cards with a title and details
- Delete existing cards
- Drag and drop cards between columns
- Responsive desktop and mobile layouts
- In-memory state with no persistence or user accounts

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- DnD Kit
- Lucide React
- Vitest
- Testing Library
- Playwright

## Getting Started

### Requirements

- Node.js 20 or later
- npm

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run test
npm run test:e2e
```

## Testing

Run unit tests:

```bash
npm run test
```

Install the Playwright browser and run end-to-end tests:

```bash
npx playwright install chromium
npm run test:e2e
```

## Project Structure

- `src/app`: Next.js routes, layout, and global styles
- `src/components`: Kanban board components
- `src/lib`: Board types and state transformation functions
- `src/test`: Unit test setup
- `tests`: Playwright browser tests

## License

This project is provided for demonstration and educational purposes.
