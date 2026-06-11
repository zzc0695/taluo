# Aura UI Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current drawing UI with Aura's circular shuffle, free selection, immersive reveal, and placement interaction while preserving the existing question, recommendation, AI reading, and history data flow.

**Architecture:** Keep `App.tsx` and all `src/domain/*` modules as the state and data owners. Rebuild `DrawingView` as a presentation state machine layered on top of `DrawSession`, and add a reusable visual card component that maps existing `TarotCard` objects into Aura-style card faces.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, existing CSS in `src/styles.css`, no Tailwind migration, no new AI package.

---

## File Structure

- Modify: `src/App.test.tsx`
  - Updates workflow tests from the old sequential "抽取下一张" button to the new circular deck, focused reveal, and placement flow.
- Create: `src/components/TarotVisualCard.tsx`
  - Owns Aura-style card back and card face markup. Accepts existing domain card data and never imports new package demo data.
- Modify: `src/components/DrawingView.tsx`
  - Replaces the flat shuffle stage with an interaction state machine: intro, shuffling, selecting, focused, revealed, placing, complete.
- Modify: `src/styles.css`
  - Ports the Aura-style visual language into the existing plain CSS system.
- Do not modify: `src/domain/*`, `src/server/ai.ts`, `server.mjs`
  - These files are explicitly outside scope.

## Task 1: Update App Workflow Tests For The New Drawing Interaction

**Files:**
- Modify: `src/App.test.tsx`

- [ ] **Step 1: Replace the old sequential drawing expectations**

In `src/App.test.tsx`, update the `draws cards sequentially before showing result` test to use the new interaction labels and test ids:

```tsx
  it("draws cards through the circular deck before showing result", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("你的问题"), "今天给我一个提醒");
    await user.click(screen.getByRole("button", { name: "推荐牌阵" }));
    await user.click(screen.getByRole("button", { name: "开始洗牌" }));

    await user.click(screen.getByRole("button", { name: "开始洗牌与占卜" }));
    await screen.findByTestId("deck-ring");

    await user.click(screen.getByTestId("deck-ring-card-0"));
    expect(screen.getByTestId("focused-card")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "生成解读" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "揭示牌面" }));
    await user.click(screen.getByRole("button", { name: "放置卡牌" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "生成解读" })).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "生成解读" }));

    await waitFor(() => expect(screen.getByText("固定牌义摘要")).toBeInTheDocument());
  });
```

- [ ] **Step 2: Update the history workflow drawing helper section**

In the `saves and opens a reading from history` test, replace the old draw button sequence with the same new interaction:

```tsx
    await user.click(screen.getByRole("button", { name: "开始洗牌" }));
    await user.click(screen.getByRole("button", { name: "开始洗牌与占卜" }));
    await screen.findByTestId("deck-ring");
    await user.click(screen.getByTestId("deck-ring-card-0"));
    await user.click(screen.getByRole("button", { name: "揭示牌面" }));
    await user.click(screen.getByRole("button", { name: "放置卡牌" }));
    await user.click(await screen.findByRole("button", { name: "生成解读" }));
```

- [ ] **Step 3: Run the targeted test to verify it fails**

Run:

```powershell
npm test -- src/App.test.tsx --run
```

Expected: the updated tests fail because `deck-ring`, `deck-ring-card-0`, "揭示牌面", and "放置卡牌" do not exist yet.

- [ ] **Step 4: Commit the failing tests**

```powershell
git add src/App.test.tsx
git commit -m "test: cover aura drawing interaction"
```

## Task 2: Add The Aura Card Visual Component

**Files:**
- Create: `src/components/TarotVisualCard.tsx`

- [ ] **Step 1: Create the component**

Create `src/components/TarotVisualCard.tsx`:

```tsx
import { Compass, Moon, Sparkles, Star } from "lucide-react";
import type { CardOrientation } from "../domain/draw";
import type { TarotCard } from "../domain/tarot";

interface TarotVisualCardProps {
  card?: TarotCard;
  orientation?: CardOrientation;
  isRevealed?: boolean;
  isInteractive?: boolean;
  className?: string;
  onClick?(): void;
}

export function TarotVisualCard({
  card,
  orientation,
  isRevealed = false,
  isInteractive = false,
  className = "",
  onClick
}: TarotVisualCardProps) {
  const cardClassName = [
    "tarot-visual-card",
    isRevealed ? "is-revealed" : "is-hidden",
    isInteractive ? "is-interactive" : "",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={cardClassName} onClick={onClick} disabled={!isInteractive} aria-label={isRevealed && card ? card.name : "塔罗牌背面"}>
      <span className="tarot-card-inner">
        <span className="tarot-card-back" aria-hidden={isRevealed}>
          <span className="tarot-card-border" />
          <Compass className="tarot-card-compass" aria-hidden="true" />
          <Moon className="tarot-card-moon" aria-hidden="true" />
          <span className="tarot-card-stars">
            <Star aria-hidden="true" />
            <Sparkles aria-hidden="true" />
            <Star aria-hidden="true" />
          </span>
        </span>
        <span className="tarot-card-face" aria-hidden={!isRevealed}>
          {card && (
            <>
              <span className="tarot-card-number">{card.arcana === "major" ? "Major Arcana" : card.suit ?? "Minor Arcana"}</span>
              <strong>{card.name}</strong>
              <span className="tarot-card-element">{card.element}</span>
              <span className="tarot-card-orientation">{orientation === "reversed" ? "逆位" : "正位"}</span>
              <span className="tarot-card-keywords">{card.keywords.slice(0, 3).join(" / ")}</span>
            </>
          )}
        </span>
      </span>
    </button>
  );
}
```

- [ ] **Step 2: Run typecheck through the build**

Run:

```powershell
npm run build
```

Expected: build passes. The component is not imported yet, so this step verifies TypeScript syntax and dependency imports only.

- [ ] **Step 3: Commit the component**

```powershell
git add src/components/TarotVisualCard.tsx
git commit -m "feat: add aura tarot card component"
```

## Task 3: Replace DrawingView With Ring Selection And Focus Reveal

**Files:**
- Modify: `src/components/DrawingView.tsx`

- [ ] **Step 1: Replace the component implementation**

Replace `src/components/DrawingView.tsx` with:

```tsx
import { useEffect, useMemo, useState } from "react";
import type { ReadingContext } from "../App";
import { drawNextCard, isDrawComplete, settleFocusedCard, type DrawSession } from "../domain/draw";
import { TarotVisualCard } from "./TarotVisualCard";

const SHUFFLE_DELAY = import.meta.env.MODE === "test" ? 10 : 1400;
const PLACE_DELAY = import.meta.env.MODE === "test" ? 10 : 360;
const VISUAL_DECK_SIZE = 22;

type DrawingPhase = "intro" | "shuffling" | "selecting" | "focused" | "revealed" | "placing" | "complete";

interface DrawingViewProps {
  context: ReadingContext;
  session: DrawSession;
  isGenerating: boolean;
  onSessionChange(session: DrawSession): void;
  onGenerate(): void;
}

export function DrawingView({ context, session, isGenerating, onSessionChange, onGenerate }: DrawingViewProps) {
  const [phase, setPhase] = useState<DrawingPhase>("intro");
  const [availableDeck, setAvailableDeck] = useState<number[]>(() => Array.from({ length: VISUAL_DECK_SIZE }, (_, index) => index));
  const [selectedVisualCard, setSelectedVisualCard] = useState<number | null>(null);

  const complete = session.status === "complete" && isDrawComplete(session);
  const currentPosition = context.spread.positions[session.drawnCards.length];

  useEffect(() => {
    if (complete) {
      setPhase("complete");
    }
  }, [complete]);

  const ringCards = useMemo(() => availableDeck, [availableDeck]);

  function beginShuffle() {
    setAvailableDeck(Array.from({ length: VISUAL_DECK_SIZE }, (_, index) => index));
    setSelectedVisualCard(null);
    setPhase("shuffling");
    window.setTimeout(() => setPhase("selecting"), SHUFFLE_DELAY);
  }

  function chooseCard(deckIndex: number) {
    if (phase !== "selecting" || session.status !== "ready") return;
    setSelectedVisualCard(deckIndex);
    onSessionChange(drawNextCard(session));
    setPhase("focused");
  }

  function revealCard() {
    if (phase !== "focused") return;
    setPhase("revealed");
  }

  function placeCard() {
    if (phase !== "revealed" || !session.focusedCard) return;
    setPhase("placing");
    window.setTimeout(() => {
      if (selectedVisualCard !== null) {
        setAvailableDeck((current) => current.filter((index) => index !== selectedVisualCard));
      }
      setSelectedVisualCard(null);
      onSessionChange(settleFocusedCard(session));
      setPhase(isDrawComplete(session) ? "complete" : "selecting");
    }, PLACE_DELAY);
  }

  return (
    <section className="drawing-view aura-drawing-view">
      <div className="section-heading aura-section-heading">
        <p className="eyebrow">Shuffle and draw</p>
        <h2>{context.spread.name}</h2>
        <p>
          已抽取 {session.drawnCards.length} / {context.spread.cardCount}
          {currentPosition ? ` · 下一张：${currentPosition.label}` : ""}
        </p>
      </div>

      {phase === "intro" && (
        <div className="aura-deck-intro">
          <div className="aura-stacked-deck" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <span key={index} style={{ "--i": index } as React.CSSProperties} />
            ))}
          </div>
          <button type="button" className="primary-button aura-primary-button" onClick={beginShuffle}>
            开始洗牌与占卜
          </button>
        </div>
      )}

      {(phase === "shuffling" || phase === "selecting" || phase === "focused" || phase === "revealed" || phase === "placing") && (
        <div className={`aura-ring-stage ${phase === "shuffling" ? "is-shuffling" : "is-selecting"}`} data-testid="deck-ring" aria-label="环形洗牌区域">
          <div className="aura-ring-copy" aria-live="polite">
            <strong>{phase === "shuffling" ? "洗牌中" : "点击抽取"}</strong>
            <span>{phase === "shuffling" ? "卡牌正在展开" : `选择第 ${session.drawnCards.length + 1} 张牌`}</span>
          </div>
          <div className="aura-card-ring">
            {ringCards.map((deckIndex, index) => (
              <button
                key={deckIndex}
                type="button"
                className="aura-ring-card"
                data-testid={`deck-ring-card-${index}`}
                disabled={phase !== "selecting" || session.status !== "ready"}
                onClick={() => chooseCard(deckIndex)}
                style={
                  {
                    "--angle": `${(360 / Math.max(ringCards.length, 1)) * index}deg`,
                    "--delay": `${index * 28}ms`
                  } as React.CSSProperties
                }
              >
                <span />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="spread-board aura-spread-board" aria-label="牌阵">
        {context.spread.positions.map((position, index) => {
          const drawn = session.drawnCards[index];
          return (
            <div className="spread-slot aura-spread-slot" key={position.label}>
              <span>{position.label}</span>
              {drawn ? (
                <>
                  <strong>{drawn.card.name}</strong>
                  <small>{drawn.orientation === "upright" ? "正位" : "逆位"}</small>
                </>
              ) : (
                <em>等待抽取</em>
              )}
            </div>
          );
        })}
      </div>

      {session.focusedCard && (phase === "focused" || phase === "revealed" || phase === "placing") && (
        <div className="focus-layer aura-focus-layer" data-testid="focused-card" aria-live="polite">
          <div className="aura-focus-panel">
            <p>{session.focusedCard.position.label}</p>
            <TarotVisualCard
              card={session.focusedCard.card}
              orientation={session.focusedCard.orientation}
              isRevealed={phase === "revealed" || phase === "placing"}
              isInteractive={phase === "focused"}
              onClick={revealCard}
              className="aura-focus-card"
            />
            {phase === "focused" && (
              <button type="button" className="ghost-button" onClick={revealCard}>
                揭示牌面
              </button>
            )}
            {(phase === "revealed" || phase === "placing") && (
              <button type="button" className="primary-button" onClick={placeCard} disabled={phase === "placing"}>
                {phase === "placing" ? "放置中" : "放置卡牌"}
              </button>
            )}
          </div>
        </div>
      )}

      {complete && (
        <div className="action-row aura-action-row">
          <button type="button" className="primary-button aura-primary-button" onClick={onGenerate} disabled={isGenerating}>
            {isGenerating ? "生成中" : "生成解读"}
          </button>
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 2: Run the targeted App test**

Run:

```powershell
npm test -- src/App.test.tsx --run
```

Expected: the targeted App tests pass. CSS is not required for Testing Library selectors, so failures at this point indicate a component state or selector bug that must be fixed before continuing.

- [ ] **Step 3: Commit the DrawingView rewrite**

```powershell
git add src/components/DrawingView.tsx
git commit -m "feat: add aura drawing interaction"
```

## Task 4: Port Aura Visual Styling Into Plain CSS

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Add global Aura background and drawing styles**

Append this CSS to `src/styles.css`, then remove old `.deck-stage`, `.deck-card`, `.is-shuffling .deck-card`, `.focus-card`, and `@keyframes shuffle` rules if they are no longer referenced:

```css
body {
  background:
    radial-gradient(circle at 78% 8%, rgba(148, 163, 184, 0.13), transparent 30%),
    radial-gradient(circle at 18% 84%, rgba(79, 70, 229, 0.12), transparent 28%),
    #050509;
}

.app-shell::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 42px 42px;
  opacity: 0.16;
}

.aura-drawing-view {
  display: grid;
  gap: 22px;
}

.aura-deck-intro {
  min-height: 380px;
  display: grid;
  place-items: center;
  gap: 28px;
}

.aura-stacked-deck {
  position: relative;
  width: 180px;
  height: 270px;
}

.aura-stacked-deck span,
.aura-ring-card span {
  position: absolute;
  inset: 0;
  border: 1px solid rgba(226, 232, 240, 0.2);
  border-radius: 14px;
  background:
    linear-gradient(145deg, rgba(226, 232, 240, 0.14), transparent),
    linear-gradient(160deg, #1e293b, #020617);
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.38);
}

.aura-stacked-deck span {
  transform: translateX(calc((var(--i) - 1) * 18px)) rotate(calc((var(--i) - 1) * 8deg));
}

.aura-ring-stage {
  position: relative;
  min-height: 500px;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.aura-card-ring {
  position: relative;
  width: min(82vw, 520px);
  height: min(82vw, 520px);
  max-width: 520px;
  max-height: 520px;
  animation: aura-ring-spin 96s linear infinite;
}

.aura-ring-stage.is-shuffling .aura-card-ring {
  animation: aura-ring-spin 2.4s ease-in-out;
}

.aura-ring-card {
  position: absolute;
  left: 50%;
  top: 50%;
  width: clamp(42px, 8vw, 72px);
  aspect-ratio: 0.66;
  border: 0;
  padding: 0;
  background: transparent;
  transform: translate(-50%, -50%) rotate(var(--angle)) translateY(calc(-1 * min(34vw, 210px))) rotate(calc(-1 * var(--angle)));
  transition: transform 220ms ease, opacity 220ms ease;
  animation: aura-card-fan 620ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: var(--delay);
}

.aura-ring-card:not(:disabled):hover {
  transform: translate(-50%, -50%) rotate(var(--angle)) translateY(calc(-1 * min(34vw, 224px))) rotate(calc(-1 * var(--angle))) scale(1.08);
}

.aura-ring-card:disabled {
  cursor: default;
}

.aura-ring-copy {
  position: absolute;
  z-index: 2;
  display: grid;
  gap: 8px;
  text-align: center;
  color: #e2e8f0;
}

.aura-ring-copy span {
  color: #94a3b8;
}

.aura-focus-layer {
  z-index: 40;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(16px);
}

.aura-focus-panel {
  display: grid;
  justify-items: center;
  gap: 22px;
  text-align: center;
}

.tarot-visual-card {
  width: 220px;
  aspect-ratio: 0.66;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  perspective: 1000px;
}

.tarot-card-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 620ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.tarot-visual-card.is-revealed .tarot-card-inner {
  transform: rotateY(180deg);
}

.tarot-card-back,
.tarot-card-face {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  backface-visibility: hidden;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 34px 90px rgba(0, 0, 0, 0.62);
}

.tarot-card-back {
  background: linear-gradient(160deg, #1e293b, #020617);
  border: 1px solid rgba(226, 232, 240, 0.22);
}

.tarot-card-face {
  align-content: center;
  gap: 10px;
  padding: 22px;
  transform: rotateY(180deg);
  background: linear-gradient(150deg, #f8fafc, #cbd5e1);
  color: #0f172a;
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.aura-focus-card {
  width: min(72vw, 300px);
  transform: perspective(1000px) rotateX(6deg) rotateY(-8deg);
}

@keyframes aura-ring-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes aura-card-fan {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0) rotate(calc(-1 * var(--angle))) scale(0.6);
  }
  to {
    opacity: 1;
  }
}
```

- [ ] **Step 2: Run build**

Run:

```powershell
npm run build
```

Expected: build passes. CSS may still need visual tuning, but TypeScript and production bundling must succeed.

- [ ] **Step 3: Commit CSS**

```powershell
git add src/styles.css
git commit -m "style: port aura drawing visuals"
```

## Task 5: Verify Full Workflow And Visual Behavior

**Files:**
- Modify only if verification exposes a defect: `src/App.test.tsx`, `src/components/DrawingView.tsx`, `src/components/TarotVisualCard.tsx`, `src/styles.css`

- [ ] **Step 1: Run all tests**

Run:

```powershell
npm test -- --run
```

Expected: all Vitest suites pass, including domain tests.

- [ ] **Step 2: Run production build**

Run:

```powershell
npm run build
```

Expected: TypeScript build and Vite build both pass.

- [ ] **Step 3: Start the dev server**

Run:

```powershell
npm run dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL, usually `http://127.0.0.1:5173/`.

- [ ] **Step 4: Browser-verify the drawing flow**

Open the local Vite URL in the in-app browser and manually verify:

- question entry still validates and advances;
- recommendation still uses current categories;
- "开始洗牌与占卜" opens a ring of cards;
- ring cards rotate and are clickable;
- selecting a card opens the full-screen focus layer;
- reveal and placement work;
- final card exposes "生成解读";
- result and history still work.

- [ ] **Step 5: Commit any verification fixes**

If fixes were needed:

```powershell
git add src/App.test.tsx src/components/DrawingView.tsx src/components/TarotVisualCard.tsx src/styles.css
git commit -m "fix: polish aura drawing workflow"
```

If no fixes were needed, do not create an empty commit.

## Self-Review Checklist

- The plan never imports `src/data/tarot.ts` from the new package.
- The plan never modifies `src/domain/tarot.ts`, `src/domain/recommendation.ts`, `src/domain/draw.ts`, `src/domain/ai.ts`, or `src/domain/history.ts`.
- The ring interaction is visual selection layered over the existing shuffled `DrawSession.deck`.
- The number of placed cards follows `context.spread.cardCount`.
- Slot labels follow `context.spread.positions`.
- Tests cover the new reveal and placement flow before result generation.
