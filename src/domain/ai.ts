import type { DeckStyle, Spread } from "./tarot";
import type { PositionedDrawnCard } from "./draw";
import type { RiskLevel } from "./recommendation";

export interface AiCardResult {
  cardId: string;
  position: string;
  interpretation: string;
}

export interface AiResult {
  summary: string;
  overview: string;
  advice: string[];
  cards: AiCardResult[];
  caution: string;
}

export interface AiRequestInput {
  question: string;
  spread: Spread;
  deckStyle: DeckStyle;
  drawnCards: PositionedDrawnCard[];
  riskLevel?: RiskLevel;
  reason?: string;
}

export interface AiRequestPayload {
  context: {
    question: string;
    spread: Pick<Spread, "id" | "name" | "description" | "positions">;
    deckStyle: DeckStyle;
    riskLevel: RiskLevel;
    drawnCards: Array<{
      cardId: string;
      name: string;
      orientation: string;
      position: string;
      positionMeaning: string;
      keywords: string[];
      fixedMeaning: string;
      beginnerMeaning: string;
      advice: string;
    }>;
  };
  safetyInstructions: string;
  responseSchema: {
    type: "object";
    required: string[];
    properties: Record<string, unknown>;
  };
}

export function buildAiRequest(input: AiRequestInput): AiRequestPayload {
  return {
    context: {
      question: input.question,
      spread: {
        id: input.spread.id,
        name: input.spread.name,
        description: input.spread.description,
        positions: input.spread.positions
      },
      deckStyle: input.deckStyle,
      riskLevel: input.riskLevel ?? "normal",
      drawnCards: input.drawnCards.map((drawn) => ({
        cardId: drawn.card.id,
        name: drawn.card.name,
        orientation: drawn.orientation,
        position: drawn.position.label,
        positionMeaning: drawn.position.meaning,
        keywords: drawn.card.keywords,
        fixedMeaning: drawn.orientation === "upright" ? drawn.card.uprightMeaning : drawn.card.reversedMeaning,
        beginnerMeaning: drawn.card.beginnerMeaning,
        advice: drawn.card.advice
      }))
    },
    safetyInstructions:
      "请用温和、支持性的中文解读。不要做绝对预测，不要声称命运确定，不要替代医疗、法律、财务或心理危机建议。遇到高影响或危机问题时，鼓励用户寻求专业帮助，并把塔罗定位为娱乐和自我反思。",
    responseSchema: {
      type: "object",
      required: ["summary", "overview", "advice", "cards", "caution"],
      properties: {
        summary: { type: "string" },
        overview: { type: "string" },
        advice: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 3 },
        cards: {
          type: "array",
          items: {
            type: "object",
            required: ["cardId", "position", "interpretation"],
            properties: {
              cardId: { type: "string" },
              position: { type: "string" },
              interpretation: { type: "string" }
            }
          }
        },
        caution: { type: "string" }
      }
    }
  };
}

export function createFallbackResult(input: AiRequestInput): AiResult {
  const cards = input.drawnCards.map<AiCardResult>((drawn) => ({
    cardId: drawn.card.id,
    position: drawn.position.label,
    interpretation: `${drawn.position.meaning} ${drawn.card.beginnerMeaning} ${
      drawn.orientation === "upright" ? drawn.card.uprightMeaning : drawn.card.reversedMeaning
    }`
  }));

  return {
    summary: "暂时使用固定牌义完成这次解读，你仍然可以从牌面主题里获得自我反思的线索。",
    overview: `${input.reason ?? "本次牌阵"}。这些牌共同提示你先看清当前状态，再把注意力放回可行动的小步骤。`,
    advice: [
      "先写下你最真实的担心和期待。",
      "选择一个今天就能完成的小行动。",
      "如果问题涉及重大决定，请结合现实信息和专业意见。"
    ],
    cards,
    caution: "塔罗仅供娱乐和自我反思，不替代专业建议，也不决定你的未来。"
  };
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function asAdvice(value: unknown): string[] {
  const advice = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
  const normalized = [...advice];
  if (normalized.length < 2) {
    normalized.push("把解读当作反思提示，而不是唯一答案。");
  }
  if (normalized.length < 2) {
    normalized.push("做决定前同时参考现实信息和可信建议。");
  }
  return normalized.slice(0, 3);
}

export function normalizeAiResult(value: unknown): AiResult {
  const object = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const cards = Array.isArray(object.cards)
    ? object.cards
        .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
        .map((item) => ({
          cardId: asString(item.cardId, "unknown"),
          position: asString(item.position, "牌位"),
          interpretation: asString(item.interpretation, "这张牌提醒你回到当下可以理解和行动的部分。")
        }))
    : [];

  return {
    summary: asString(object.summary, "这次解读适合作为温和的自我反思。"),
    overview: asString(object.overview, "请把牌面主题和现实信息一起考虑。"),
    advice: asAdvice(object.advice),
    cards,
    caution: asString(object.caution, "塔罗仅供娱乐和自我反思，不替代专业建议。")
  };
}
