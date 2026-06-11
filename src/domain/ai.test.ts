import { describe, expect, it } from "vitest";
import { buildAiRequest, createFallbackResult, normalizeAiResult } from "./ai";
import { drawCards } from "./draw";
import { getDeckStyle, getSpread, tarotCards } from "./tarot";

const spread = getSpread("past-present-future");
const deckStyle = getDeckStyle("classic-rider-waite");
const drawn = drawCards(tarotCards, spread.cardCount, () => 0.01).map((item, index) => ({
  ...item,
  position: spread.positions[index],
  index
}));

describe("buildAiRequest", () => {
  it("includes fixed meanings, positions, safety instructions, and schema", () => {
    const request = buildAiRequest({
      question: "这段关系未来怎么发展？",
      spread,
      deckStyle,
      drawnCards: drawn,
      riskLevel: "high"
    });

    expect(request.context.question).toBe("这段关系未来怎么发展？");
    expect(request.context.drawnCards[0].fixedMeaning).toContain(drawn[0].card.uprightMeaning);
    expect(request.context.drawnCards[0].positionMeaning).toBe("已经影响当前局面的背景。");
    expect(request.safetyInstructions).toContain("不要做绝对预测");
    expect(request.safetyInstructions).toContain("专业帮助");
    expect(request.responseSchema.required).toContain("summary");
  });
});

describe("createFallbackResult", () => {
  it("renders usable fixed interpretations without AI", () => {
    const fallback = createFallbackResult({
      question: "今天需要注意什么？",
      spread,
      deckStyle,
      drawnCards: drawn,
      reason: "测试原因"
    });

    expect(fallback.summary).toContain("固定牌义");
    expect(fallback.cards).toHaveLength(3);
    expect(fallback.cards[0].interpretation).toContain(drawn[0].card.beginnerMeaning);
    expect(fallback.caution).toContain("娱乐");
  });
});

describe("normalizeAiResult", () => {
  it("keeps valid structured results and fills missing advice", () => {
    const normalized = normalizeAiResult({
      summary: "先看清自己的真实需求。",
      overview: "这是一段温和的解读。",
      advice: ["先沟通"],
      cards: [],
      caution: "仅供反思。"
    });

    expect(normalized.advice.length).toBeGreaterThanOrEqual(2);
    expect(normalized.summary).toBe("先看清自己的真实需求。");
  });
});
