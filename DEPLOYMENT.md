# Hyves Deployment Guide

This project now runs as a Next.js application using the App Router.

## Prerequisites

- Node.js 20 LTS or 22+
- npm

## Build

```bash
npm install
npm run build
```

## Start

```bash
npm start
```

The production server listens on the port provided by the hosting platform, or `3000` locally.

## API Routes

The careers page uses the local Next.js route handlers under `src/app/api/roles`:

- `GET/POST /api/roles`
- `DELETE /api/roles/:id`

Blog and policy content is loaded from the Hyves backend API.

## Data Persistence

Career roles are stored in `roles.json` at runtime, with a temporary-directory fallback for read-only environments. Blog and policy content is managed by the Hyves backend API.

For production with multiple instances or serverless deployments, migrate this data to a managed database or object store so updates persist reliably across deployments.

## Vercel

Vercel can detect and deploy the Next.js app directly:

```bash
npm install
npm run build
```

No custom rewrite to `index.html` is needed.
