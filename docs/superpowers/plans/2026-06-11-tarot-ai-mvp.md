# AI Tarot MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved beginner-friendly AI tarot MVP as a local Vite React app with sequential shuffle/draw/reveal interactions, structured AI fallback, and local reading history.

**Architecture:** Use a browser-first React state machine for the reading flow, small domain modules for tarot data and recommendation rules, and one local Express API endpoint for AI interpretation so API keys never enter client code. The draw interaction is modeled as explicit state (`idle`, `shuffling`, `drawing`, `focused`, `complete`) so tests can verify the required one-card-at-a-time behavior independently of animation timing.

**Tech Stack:** Vite, React, TypeScript, Vitest, React Testing Library, Express, OpenAI Node SDK, CSS animations.

---

## File Structure

- `package.json`: scripts and dependencies for Vite, tests, and the API server.
- `index.html`, `src/main.tsx`, `src/App.tsx`: app shell and top-level flow.
- `src/domain/tarot.ts`: fixed tarot cards, spreads, and deck styles.
- `src/domain/recommendation.ts`: rule-based spread and deck recommendation.
- `src/domain/draw.ts`: no-duplicate card drawing and draw state transitions.
- `src/domain/history.ts`: latest-five local history store.
- `src/domain/ai.ts`: AI request payload and fallback interpretation helpers.
- `src/server/ai.ts`, `server.mjs`: local AI route using `OPENAI_API_KEY` when available and graceful fallback when unavailable.
- `src/components/*.tsx`: focused views for question, recommendation, drawing, result, and history.
- `src/styles.css`: responsive visual system, shuffle animation, sequential draw reveal, and card settling.
- `src/**/*.test.ts`, `src/**/*.test.tsx`: behavior tests for rules, draw flow, AI payload, history, and core UI states.

## Tasks

### Task 1: Scaffold Vite React TypeScript app

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `src/test/setup.ts`

- [ ] Add project scripts: `dev`, `server`, `test`, `build`, and `preview`.
- [ ] Install runtime dependencies: `@vitejs/plugin-react`, `vite`, `typescript`, `react`, `react-dom`, `lucide-react`, `express`, `openai`, `zod`.
- [ ] Install test dependencies: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`.
- [ ] Run `npm test -- --run`; expected first result may fail only because no tests exist yet.

### Task 2: Implement tarot data, spreads, and recommendations with TDD

**Files:**
- Create: `src/domain/tarot.ts`
- Create: `src/domain/recommendation.ts`
- Create: `src/domain/recommendation.test.ts`

- [ ] Write tests for relationship, career/study, choice, timeline, and general questions mapping to the correct spread.
- [ ] Verify the recommendation tests fail before implementation.
- [ ] Add three deck styles, five spread records, and a fixed Rider-Waite-based card dataset sufficient for a complete 78-card draw.
- [ ] Implement `recommendReading(question)` returning `{ spread, deckStyle, reason, riskLevel }`.
- [ ] Run `npm test -- --run src/domain/recommendation.test.ts`; expected PASS.

### Task 3: Implement sequential draw state and no-duplicate card draw with TDD

**Files:**
- Create: `src/domain/draw.ts`
- Create: `src/domain/draw.test.ts`

- [ ] Write tests that `drawCards` returns the requested count, never duplicates cards, and assigns upright/reversed states.
- [ ] Write tests that the draw state allows only the next card to be drawn and reports complete only after the spread count is reached.
- [ ] Verify tests fail before implementation.
- [ ] Implement `drawCards`, `createDrawSession`, `drawNextCard`, and `isDrawComplete`.
- [ ] Run `npm test -- --run src/domain/draw.test.ts`; expected PASS.

### Task 4: Implement AI payload and fallback interpretation with TDD

**Files:**
- Create: `src/domain/ai.ts`
- Create: `src/domain/ai.test.ts`
- Create: `src/server/ai.ts`
- Create: `server.mjs`

- [ ] Write tests that AI payload includes question, spread positions, drawn cards, fixed meanings, safety instructions, and required response schema.
- [ ] Write tests that fallback interpretation renders card meanings when AI is unavailable.
- [ ] Verify tests fail before implementation.
- [ ] Implement `buildAiRequest`, `createFallbackResult`, and `normalizeAiResult`.
- [ ] Add Express `POST /api/reading` endpoint. If `OPENAI_API_KEY` is missing or the OpenAI request fails, return fallback content with `source: "fallback"`.
- [ ] Run `npm test -- --run src/domain/ai.test.ts`; expected PASS.

### Task 5: Implement latest-five local history with TDD

**Files:**
- Create: `src/domain/history.ts`
- Create: `src/domain/history.test.ts`

- [ ] Write tests that saving six readings keeps only five, newest first.
- [ ] Write tests for deleting one item, clearing all items, and storage unavailable fallback.
- [ ] Verify tests fail before implementation.
- [ ] Implement `createHistoryStore(storage)`, `saveReading`, `deleteReading`, `clearReadings`, and `listReadings`.
- [ ] Run `npm test -- --run src/domain/history.test.ts`; expected PASS.

### Task 6: Build the React reading flow

**Files:**
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/components/QuestionView.tsx`
- Create: `src/components/RecommendationView.tsx`
- Create: `src/components/DrawingView.tsx`
- Create: `src/components/ResultView.tsx`
- Create: `src/components/HistoryView.tsx`
- Create: `src/App.test.tsx`

- [ ] Write UI tests for empty question validation, recommendation display, manual spread/deck switching, sequential draw gating, result fallback rendering, and history navigation.
- [ ] Verify UI tests fail before implementation.
- [ ] Implement the app flow: `question -> recommendation -> drawing -> result -> history`.
- [ ] Ensure the draw screen draws one card at a time and blocks result generation until all spread positions are filled.
- [ ] Run `npm test -- --run src/App.test.tsx`; expected PASS.

### Task 7: Implement visual design and motion requirements

**Files:**
- Create: `src/styles.css`
- Modify: `src/components/DrawingView.tsx`
- Modify: `src/components/ResultView.tsx`

- [ ] Add the classic astrological ritual visual style: dark background, restrained gold linework, moon/star motifs, and readable beginner-facing text.
- [ ] Add shuffle animation using moving/fanning card backs.
- [ ] Add draw animation where one selected card leaves the deck, enters the center focus layer, scales up, flips, then settles into the next spread position.
- [ ] Add responsive layouts for mobile and desktop.
- [ ] Keep visible buttons and controls stable in size so animation and labels do not shift layout.

### Task 8: Verify full MVP

**Files:**
- No new files expected.

- [ ] Run `npm test -- --run`; expected PASS.
- [ ] Run `npm run build`; expected PASS.
- [ ] Start the local app server and inspect it in the browser.
- [ ] Verify desktop and mobile screenshots: no blank page, no major overlap, shuffle animation visible, draw focus layer visible, result and history usable.
- [ ] Fix any failures found by tests, build, or browser inspection.
