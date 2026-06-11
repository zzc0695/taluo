# Aura UI Migration Design

## Goal

Replace the current visual UI/UX with the new Aura Tarot visual language while preserving the existing application flow, domain logic, content categories, recommendation rules, AI request pipeline, and local reading history.

## Scope

This migration keeps the current product workflow:

1. The user enters a question.
2. The existing recommendation logic chooses a spread and deck style.
3. The user confirms or adjusts the spread and deck style.
4. The drawing stage uses Aura-style circular shuffling, free card selection, immersive focus, reveal, and placement.
5. The existing AI interpretation flow generates the reading.
6. The existing result and history flow saves and reopens readings.

The new UI package is used as a visual and interaction source, not as a replacement for business logic. Its static demo data and fixed three-card behavior do not replace the current `src/domain` data model.

## Non-Goals

- Do not replace `src/domain/tarot.ts` card, spread, deck style, or category definitions.
- Do not replace `src/domain/recommendation.ts` recommendation logic.
- Do not replace `src/domain/draw.ts` draw session behavior or randomization rules unless a UI adapter requires an additive helper.
- Do not replace `src/domain/ai.ts`, `src/server/ai.ts`, or the `/api/reading` request flow.
- Do not replace the local history storage contract in `src/domain/history.ts`.
- Do not add Google Gemini or `@google/genai` from the new package.
- Do not make the new package's landing-page-only flow the product flow.

## Architecture

The existing `App.tsx` remains the application state owner. It continues to switch between `question`, `recommendation`, `drawing`, `result`, and `history` views and continues to pass `ReadingContext` plus `DrawSession` into the drawing view.

The migration focuses on replacing the drawing surface and shared visual treatment. The new `DrawingView` will adapt the Aura interaction model to the current `DrawSession`:

- `session.deck` remains the source of drawn cards.
- `context.spread.positions` remains the source of slot labels and meanings.
- `context.spread.cardCount` controls how many cards must be placed.
- User clicks on a rotating visual ring to choose when to draw; the clicked ring card is a visual selection target, while the next logical card still comes from the existing session deck.

This keeps tests and domain behavior stable while making the interaction feel like free selection.

## Drawing Interaction Design

### Phase Model

The drawing view uses a UI phase model layered on top of the existing domain session:

- `intro`: initial drawing screen with the Aura-style call to action, "开始洗牌与占卜".
- `shuffling`: cards spread outward from a central stack into a circular ring with a timed shuffle transition.
- `selecting`: the ring rotates at a steady speed and the user may click any available card back.
- `focused`: the selected card opens in a full-screen focus layer with depth, blur, and card perspective.
- `revealed`: the focused card has been clicked and its face is visible.
- `placing`: the revealed card settles into the current spread position.
- `complete`: every spread position has a placed card and the user can generate the AI reading.

The UI phase is presentation state only. The canonical draw status remains in `DrawSession`.

### Circular Shuffle And Selection

When the user clicks "开始洗牌与占卜", the view creates or receives the existing draw session from `App.tsx`, displays a circular deck ring, and animates cards from the center into evenly spaced positions around the circle. The ring should rotate continuously during selection.

The ring should show enough card backs to create the feeling of a deck, independent of the selected spread's card count. A practical default is 22 visual cards, matching the new UI package. Selected visual cards are removed from the ring after placement to reinforce that a choice was made.

Clicking a visual card moves the UI into the focus phase and calls the existing draw action for the next logical card. The UI does not allow another selection while a card is focused, revealed, or placing.

### Immersive Focus And Reveal

The focus layer is full-screen and sits above the page content. It uses a dark translucent backdrop, blur, card perspective, and a centered card component. The first click on the focused card reveals the face. After reveal, the user can place the card into the current spread position.

The revealed face shows the existing domain card data:

- card name
- upright or reversed orientation
- element
- keywords
- beginner meaning or advice

The face may use an icon mapping for atmosphere, but the text comes from `src/domain/tarot.ts`.

### Placement

After the user confirms placement, the card moves into the next open spread slot. Slots are generated from `context.spread.positions`, not from hard-coded names. This means single-card, three-card, relationship, career-study, and choice spreads all use the same interaction.

Once the number of placed cards equals `context.spread.cardCount`, the drawing view exposes the existing "生成解读" action.

## Visual System

The overall UI should adopt Aura's dark celestial visual language: deep black/slate background, subtle starfield or orbital geometry, card backs with layered borders, serif display type for headings, soft glass surfaces, and restrained motion.

The implementation should avoid copying the new package's static landing-page behavior wholesale. The hero/question, recommendation, result, and history screens may receive style updates, but their current controls and state contracts remain intact.

If Tailwind is introduced from the new package, it must be done deliberately because the current project uses plain CSS. The lower-risk path is to port the visual style into `src/styles.css` and React components without adding Tailwind. The `motion` package may be added only if it materially simplifies the ring and focus animations; CSS animation is acceptable if it keeps dependencies smaller.

## Data Flow

The data flow remains:

1. `QuestionView` updates `question` in `App.tsx`.
2. `recommendReading(question)` chooses the recommended spread and deck style.
3. `startDrawing()` creates `DrawSession` with `createDrawSession(context.spread, tarotCards)`.
4. The drawing UI calls `drawNextCard(session)` when the user selects a card from the ring.
5. The drawing UI calls `settleFocusedCard(session)` or an equivalent App-owned update only after the card is placed.
6. `generateReading()` builds the AI request with `buildAiRequest()`.
7. Result and history views use the existing saved reading contract.

No new UI data file should become authoritative for card or spread content.

## Testing Strategy

Domain tests should continue to pass unchanged. UI tests should cover the preserved workflow with the new interaction:

- entering a question still advances to recommendation;
- selecting or keeping a spread still starts drawing;
- clicking "开始洗牌与占卜" reveals a selectable circular drawing stage;
- clicking a ring card opens the focused card layer;
- clicking the focused card reveals it;
- placing cards advances through spread positions;
- after the final placement, "生成解读" becomes available;
- result rendering and history actions still use existing data.

Animation timing should remain test-friendly by preserving short delays in test mode or by exposing immediate transitions under `import.meta.env.MODE === "test"`.

## Risks And Mitigations

The main risk is accidentally replacing the current content model with the new package's demo data. The mitigation is to import no authoritative data from the new package and to map visual card props from existing `TarotCard` objects.

Another risk is making the drawing interaction look free-choice while the underlying session uses a predetermined shuffled deck. This is acceptable because the domain already randomizes the deck at session creation. The clicked ring card represents the user's timing and selection gesture; it does not need to be a separate random source.

The last risk is adding Tailwind and changing build configuration unnecessarily. The recommended implementation should start with plain CSS and existing Vite configuration, adding only the `motion` dependency if CSS alone makes the focus and ring transitions too brittle.
