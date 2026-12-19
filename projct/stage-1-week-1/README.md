# Privacy-Aware Prompt Processing Framework

A gateway that finds sensitive data in prompts and retrieved documents, masks it before it
reaches a language model, and restores it only for people who are allowed to see it.

Project abstract: `GEN_AI_ABSTRACT.pdf`. Literature review: `Literature_Review_Privacy_Framework.pptx`.

## Run the frontend

    npm install
    npm run dev
    npm test

## Week 1 status

- React + Vite + TypeScript project with oxlint and Vitest
- Role selection, sign-in and registration (Admin, Analyst, Guest), lockout, auto-logout
- Sensitive-entity detection (`src/lib/detector.ts`) and masking (`src/lib/masker.ts`)
- Overview page with a live detector

Admin login: `chandu` / `Chandu#3`. Analysts use an `@company.in` email; everyone else registers as Guest.
See `PROJECT_WEEKLY_ROADMAP.md`.
