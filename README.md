# Master Your Skill

A lightweight, local-first, gamified task tracker. Earn XP by completing tasks, track time with a start/stop timer, and view your progress on a dashboard with charts.

Inspired by Malcolm Gladwell's 10,000 hours concept, this app encourages steady, deliberate practice by making your time investment visible and rewarding.

## Features
- Tasks with XP rewards, completion, and deletion
- Leveling system with increasing XP thresholds
- Start/Stop/Reset timer bound to a selected task (or general session)
- Sessions are recorded automatically on reset or when leaving the page
- Dashboard with charts (Chart.js) for XP/time trends, time by task, and completed vs pending
- Data persists locally in your browser (localStorage). No backend required.

## Run locally
Simply open `index.html` in your browser. For the dashboard, open `dashboard.html`.

Optionally, serve the folder with a static server if your browser blocks local file access for some features.

## Data model
- profile: xp, level, xpToNext, totalSeconds, tasksDone
- tasks: id, title, xp, createdAt, completedAt|null, totalSeconds
- sessions: id, taskId|null, title, startedAt, endedAt, durationSec

## Notes
- XP to next level follows a simple curve: next level requires `100 * currentLevel` XP.
- Minutes in dashboard are derived from recorded sessions (1 minute = 60 seconds).