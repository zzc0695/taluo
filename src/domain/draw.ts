import type { Spread, SpreadPosition, TarotCard } from "./tarot";

export type CardOrientation = "upright" | "reversed";
export type DrawStatus = "ready" | "focused" | "complete";

export interface DrawnCard {
  card: TarotCard;
  orientation: CardOrientation;
}

export interface PositionedDrawnCard extends DrawnCard {
  position: SpreadPosition;
  index: number;
}

export interface DrawSession {
  spread: Spread;
  deck: DrawnCard[];
  drawnCards: PositionedDrawnCard[];
  focusedCard: PositionedDrawnCard | null;
  status: DrawStatus;
}

type RandomSource = () => number;

function clampRandom(random: RandomSource): number {
  const value = random();
  if (Number.isNaN(value)) {
    return 0;
  }
  return Math.min(0.999999, Math.max(0, value));
}

export function drawCards(cards: TarotCard[], count: number, random: RandomSource = Math.random): DrawnCard[] {
  if (count > cards.length) {
    throw new Error("cannot draw more cards than the deck contains");
  }

  const remaining = [...cards];
  const drawn: DrawnCard[] = [];

  for (let i = 0; i < count; i += 1) {
    const cardIndex = Math.floor(clampRandom(random) * remaining.length);
    const [card] = remaining.splice(cardIndex, 1);
    drawn.push({
      card,
      orientation: clampRandom(random) >= 0.78 ? "reversed" : "upright"
    });
  }

  return drawn;
}

export function createDrawSession(spread: Spread, cards: TarotCard[], random: RandomSource = Math.random): DrawSession {
  return {
    spread,
    deck: drawCards(cards, spread.cardCount, random),
    drawnCards: [],
    focusedCard: null,
    status: "ready"
  };
}

export function drawNextCard(session: DrawSession): DrawSession {
  if (session.status === "focused") {
    throw new Error("focused card must settle before drawing another");
  }

  if (session.status === "complete") {
    return session;
  }

  const index = session.drawnCards.length;
  const next = session.deck[index];

  if (!next) {
    return { ...session, status: "complete", focusedCard: null };
  }

  const positioned: PositionedDrawnCard = {
    ...next,
    position: session.spread.positions[index],
    index
  };
  const drawnCards = [...session.drawnCards, positioned];
  return {
    ...session,
    drawnCards,
    focusedCard: positioned,
    status: "focused"
  };
}

export function settleFocusedCard(session: DrawSession): DrawSession {
  return {
    ...session,
    focusedCard: null,
    status: isDrawComplete(session) ? "complete" : "ready"
  };
}

export function isDrawComplete(session: DrawSession): boolean {
  return session.drawnCards.length === session.spread.cardCount;
}
