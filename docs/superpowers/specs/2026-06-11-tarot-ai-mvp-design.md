# AI Tarot MVP Design

Date: 2026-06-11
Status: Approved for planning review

## Summary

Build a beginner-friendly AI tarot website. The core experience is: enter a question, receive a recommended spread and deck style, draw cards through a light ritual interaction, read a layered AI interpretation, and optionally save the result locally.

The product should feel like a classic astrological ritual: dark background, gold linework, moon or star chart motifs, and card-spread geometry. It should not feel dark, scary, or fatalistic.

## Audience

The primary audience is tarot beginners. They need help choosing a spread, understanding what each card means, and turning a reading into practical reflection. The site should avoid expert-heavy terminology unless it explains it in plain language.

## Goals

- Let a beginner complete a full tarot reading without needing prior knowledge.
- Recommend an appropriate spread based on the user's question.
- Offer three deck styles without overwhelming the user.
- Use fixed tarot data as the interpretive foundation.
- Use AI for a personalized combined reading and action advice.
- Save the latest five readings locally without requiring login.
- Keep the experience mystical but friendly and safe.

## Non-Goals

- No account system in the MVP.
- No cloud-synced reading history.
- No paid membership or checkout flow.
- No marketplace of many tarot decks.
- No dark or horror-oriented deck style.
- No claims that readings predict fate or replace professional advice.

## Deck Styles

The MVP offers three deck styles:

1. Classic Rider-Waite: the default beginner-friendly style, using the most recognizable symbolism.
2. Modern Healing: a softer contemporary illustration style for emotional support and approachability.
3. Moon and Stars Ritual: an astrological, moon-phase, gold-line style that preserves ceremony without feeling oppressive.

The visual style may vary by deck, but the MVP can use one shared Rider-Waite-based meaning system underneath all three styles.

## Spread Types

The MVP offers five spread types:

1. Single Card Guidance: for simple reflection or immediate advice.
2. Past / Present / Future: for general questions and timelines.
3. Relationship Spread: for romantic, interpersonal, or collaboration questions.
4. Career / Study Spread: for work, school, and growth decisions.
5. Choice Advice Spread: for "A or B" decisions.

After the user enters a question, the system recommends one spread and explains why. The user can accept the recommendation or manually switch to another spread.

## User Flow

1. The user opens the site and sees the question input as the main first-screen action.
2. The user enters a question.
3. The system recommends a spread and deck style.
4. The user confirms or adjusts the recommendation.
5. The draw screen shows a short shuffle animation with cards moving as a deck, not only a static loading message.
6. The user draws the required number of cards one by one from the deck interaction.
7. Each drawn card travels into the user's main view, enlarges briefly for focus, then settles into the spread.
8. The result page displays a concise answer, then deeper interpretation.
9. The user can save the result, start over, or view recent history.

## Main Views

### Question View

The question view should be the product itself, not a marketing landing page. It includes a prominent question input, examples such as love, work, choice, relationship, and self-reflection, and a clear command to recommend a spread.

### Recommendation View

This view shows the recommended spread, recommended deck style, and a plain-language reason. It also lets the user switch between the five spreads and three deck styles.

### Drawing View

This view provides light ritual interaction:

- A short shuffle state lasting roughly one to two seconds.
- A tactile deck area where card backs move, fan, or slide during shuffle.
- A draw interaction that pulls one card at a time from the deck, instead of flatly clicking all positions.
- A focused draw reveal: the selected card animates toward the center of the viewport, scales up for readability, flips, and then moves into the next spread position.
- A requirement to draw the exact number of cards for the chosen spread.
- A card flip transition for each drawn card.

The flow should stay fast. The ceremony should support the user's focus, not become a long loading ritual.

### Result View

The result view uses progressive disclosure:

1. Core answer: one concise answer to the user's question.
2. Advice: two or three practical next steps.
3. Overview: AI-generated combined interpretation.
4. Card details: expandable sections for each card, including position, upright or reversed state, keywords, beginner explanation, and position-specific interpretation.
5. Safety reminder: a short note that tarot is for entertainment and self-reflection.

### History View

History is stored only in the user's browser. It keeps the latest five readings. Each item shows:

- Question
- Date and time
- Spread
- Deck style
- Core answer summary

The user can open a reading, delete a single reading, or clear all history. If history is empty, the page should explain that no readings have been saved and provide a way to start a new reading.

## Data Model

### Card

Each tarot card record should include:

- `id`
- `name`
- `englishName`
- `arcana`
- `suit`
- `element`
- `keywords`
- `uprightMeaning`
- `reversedMeaning`
- `beginnerMeaning`
- `advice`

### Spread

Each spread record should include:

- `id`
- `name`
- `description`
- `cardCount`
- `positions`
- `recommendedFor`
- `recommendationRules`

Each position includes a label and a plain-language meaning.

### Reading

Each saved reading should include:

- `id`
- `createdAt`
- `question`
- `spreadId`
- `deckStyleId`
- `drawnCards`
- `aiResult`

The history store keeps only the most recent five readings.

## AI Interpretation

The AI should receive structured context, not only a raw prompt. The request should include:

- User question
- Selected spread
- Selected deck style
- Drawn cards
- Upright or reversed state for each card
- Position meaning for each card
- Fixed card meanings
- Required response schema
- Safety instructions

The AI response should be parsed into a structured result:

- `summary`: one concise answer.
- `overview`: combined interpretation.
- `advice`: two or three practical suggestions.
- `cards`: per-card interpretations.
- `caution`: a gentle boundary or reflection note.

If AI generation fails, the result page should still show the drawn cards, spread positions, fixed card meanings, and a retry option for the combined interpretation.

## Safety Boundaries

The product must frame tarot as entertainment and self-reflection. It must not claim certainty, destiny, or guaranteed outcomes.

The AI system prompt should instruct the model to:

- Avoid absolute predictions.
- Avoid medical, legal, financial, or psychological crisis advice.
- Encourage professional help for high-impact or crisis situations.
- Avoid telling users to make major life decisions solely based on the reading.
- Use grounded, supportive language.

This follows the same general safety direction as OpenAI's usage policies for sensitive and high-impact decisions and common tarot disclaimers that readings do not replace professional advice.

## Local Storage

The MVP uses browser storage for recent readings. The app should explain that history is stored on the current device and browser. It may disappear if the user clears browser data or uses private browsing.

Implementation should handle storage errors gracefully. If storage is unavailable, the user can still complete readings, but saving history should show a clear message.

## Recommendation Rules

The first recommendation engine can be rule-based:

- Relationship words map to Relationship Spread.
- Work, study, exam, project, and career words map to Career / Study Spread.
- "A or B", "choose", "should I", or comparison language maps to Choice Advice Spread.
- Timeline language can map to Past / Present / Future.
- Short or general questions map to Single Card Guidance or Past / Present / Future.

The recommendation view should show the reason in beginner-friendly language.

## Error Handling

- Empty question: ask the user to enter a question.
- Very short question: suggest adding context, but allow continuing.
- High-risk question: allow reflection, but add a professional-help reminder and constrain AI output.
- AI failure: show fixed card meanings and allow retry.
- Storage failure: explain local browser storage may be unavailable.
- Empty history: show a helpful empty state and a start-reading action.

## Testing Scope

The MVP should test:

- Spread recommendation for common question categories.
- Correct card count per spread.
- Sequential draw interaction state: only the next card can be drawn, each drawn card gets an enlarged focus reveal, and the result cannot be generated until all cards are drawn.
- No duplicate card draws in one reading.
- Upright and reversed state handling.
- AI request contains fixed meanings and safety instructions.
- AI failure fallback renders usable fixed interpretations.
- History saves only the latest five readings.
- Delete one history item and clear all history.
- Mobile layout for question, drawing, result, and history views.
- Local storage unavailable state.

## Reference Links

- OpenAI Usage Policies: https://openai.com/policies/usage-policies/
- OpenAI Responsible and Safe Use: https://openai.com/academy/responsible-and-safe-use/
- MDN localStorage: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- NN/g Progressive Disclosure: https://www.nngroup.com/articles/progressive-disclosure/
- NN/g Error Message Guidelines: https://www.nngroup.com/articles/error-message-guidelines/
- WebAIM Form Validation: https://webaim.org/techniques/formvalidation/
