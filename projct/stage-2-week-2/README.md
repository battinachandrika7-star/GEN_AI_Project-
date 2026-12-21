# Privacy-Aware Prompt Processing Framework

A gateway that finds sensitive data in prompts and retrieved documents, masks it before it
reaches a language model, and restores it only for people who are allowed to see it.

Project abstract: `GEN_AI_ABSTRACT.pdf`. Literature review: `Literature_Review_Privacy_Framework.pptx`.

## Run the frontend

    npm install
    npm run dev
    npm test

## What is built

- Week 1: React + Vite + TypeScript project, role selection, sign-in and registration, lockout,
  auto-logout, detection (`src/lib/detector.ts`) and masking (`src/lib/masker.ts`)
- Week 2: Console (highlighting, masked view, role-based answer, password-protected reveal),
  Documents (upload, validation, masked download), Policies (Mask, Redact, Allow and who sees what),
  Audit log (CSV export), Benchmark (leakage of unprotected, basic redaction and this framework)

Admin login: `chandu` / `Chandu#3`. Analysts use an `@company.in` email; everyone else registers as Guest.
See `PROJECT_WEEKLY_ROADMAP.md`.
