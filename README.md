# Sahar Frontend

A React + Vite frontend project for the Sahar website.

## Overview

This project includes:

- Public pages (home, products, blog, contact, about, policies)
- Account and auth related UI
- Cart and checkout flow
- Arabic and English localization
- Reusable shared UI components

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router v7
- i18next + react-i18next
- TanStack Query
- Radix UI

## Getting Started

Requirements:

- Node.js 18+ (recommended)
- npm

Install dependencies and run the app:

```bash
npm install
npm run dev
```

The app runs locally on the URL printed by Vite (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Type-check and create production build
- `npm run preview`: Preview production build locally
- `npm run lint`: Run ESLint checks

## Project Structure

```text
src/
	components/    Reusable feature components
	contexts/      Global state providers (auth, cart, settings)
	data/          Static/local data
	helpers/       Utility helpers
	hooks/         Custom React hooks
	i18n/          Localization files and setup
	pages/         Route-level pages
public/
	images/        Static images
	fonts/         Static fonts
```

## Build

To generate production files:

```bash
npm run build
```

Build output is generated in the `dist/` folder.
