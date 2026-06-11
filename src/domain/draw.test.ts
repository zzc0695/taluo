import { describe, expect, it } from "vitest";
import { drawCards, createDrawSession, drawNextCard, isDrawComplete, settleFocusedCard } from "./draw";
import { getSpread, tarotCards } from "./tarot";

describe("drawCards", () => {
  it("draws the requested count without duplicates", () => {
    const drawn = drawCards(tarotCards, 5, () => 0.01);

    expect(drawn).toHaveLength(5);
    expect(new Set(drawn.map((item) => item.card.id)).size).toBe(5);
  });

  it("assigns upright and reversed states", () => {
    const drawn = drawCards(tarotCards, 2, () => 0.9);

    expect(drawn[0].orientation).toBe("reversed");
    expect(drawn[1].orientation).toBe("reversed");
  });
});

describe("draw session", () => {
  it("draws one card at a time and completes only after all positions are filled", () => {
    const spread = getSpread("past-present-future");
    const session = createDrawSession(spread, tarotCards, () => 0.01);

    expect(session.status).toBe("ready");
    expect(isDrawComplete(session)).toBe(false);

    const first = drawNextCard(session);
    expect(first.drawnCards).toHaveLength(1);
    expect(first.focusedCard?.position.label).toBe("过去");
    expect(first.status).toBe("focused");
    expect(isDrawComplete(first)).toBe(false);

    const second = drawNextCard({ ...first, status: "ready", focusedCard: null });
    const third = drawNextCard({ ...second, status: "ready", focusedCard: null });

    expect(third.drawnCards).toHaveLength(3);
    expect(third.status).toBe("focused");
    expect(isDrawComplete(third)).toBe(true);

    const settled = settleFocusedCard(third);
    expect(settled.status).toBe("complete");
  });

  it("blocks drawing while a card is in focus", () => {
    const session = createDrawSession(getSpread("past-present-future"), tarotCards, () => 0.01);
    const focused = drawNextCard(session);

    expect(() => drawNextCard(focused)).toThrow("focused card must settle before drawing another");
  });
});
