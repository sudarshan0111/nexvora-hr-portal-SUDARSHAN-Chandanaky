# Nexvora HR Portal

A full-stack HR and task management portal built with **React + Vite + TypeScript** on the frontend and **Hono on Cloudflare Workers + D1 (SQLite)** on the backend.

## Live URLs

- **Frontend (Vercel):** https://nexvora-hr-portal-sudarshan-chandan.vercel.app
- **Backend API (Cloudflare Workers):** https://nexvora-hr-api.nexvora-hr-api.workers.dev

## Features

- **People Management:** View, add, and update employees/team members with sequential IDs (`p1`, `p2`, …) and duplicate-email protection.
- **Task Tracking:** Create tasks with priorities, due dates, reference links, and multiple assignees.
- **Task Updates & Review:** Assignees can update statuses, progress notes, and work links; reviewers can approve or send tasks back with feedback.
- **Comments & Activity Log:** Built-in task comments and full activity history.
- **Notifications:** Per-recipient notifications with read-state tracking.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS (deployed on **Vercel**)
- **Backend:** Hono, Cloudflare Workers
- **Database:** Cloudflare D1 (`nexvora-hr-db`)

## Project Structure

```text
nexvora-hr-portal-SUDARSHAN-Chandanaky/
├── src/                  # React frontend source
├── worker/               # Cloudflare Worker API (Hono + D1)
│   ├── src/index.ts      # API routes & dynamic CORS config
│   └── wrangler.toml     # Worker & D1 database bindings
├── package.json
└── README.md
