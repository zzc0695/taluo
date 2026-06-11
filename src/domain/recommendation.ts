import { deckStyles, spreads, type DeckStyle, type Spread } from "./tarot";

export type RiskLevel = "normal" | "high";

export interface ReadingRecommendation {
  spread: Spread;
  deckStyle: DeckStyle;
  reason: string;
  riskLevel: RiskLevel;
}

const highRiskPattern = /(治疗|停药|自杀|伤害自己|法律|投资|借贷|诊断|危机)/i;
const relationshipPattern = /(伴侣|恋爱|爱情|喜欢|分手|复合|关系|沟通|朋友|同事|合作)/i;
const careerPattern = /(工作|职业|事业|项目|考试|学习|学校|升职|面试|offer|作业)/i;
const choicePattern = /(A\s*or\s*B|a\s*or\s*b|选择|应该.*还是|还是|要不要|是否|should i)/i;
const timelinePattern = /(过去.*现在.*未来|过去|未来.*发展|发展.*趋势|三个月|半年|今年|以后)/i;

function spreadById(id: string): Spread {
  const spread = spreads.find((item) => item.id === id);
  if (!spread) {
    throw new Error(`Missing spread ${id}`);
  }
  return spread;
}

export function recommendReading(question: string): ReadingRecommendation {
  const normalized = question.trim();
  const riskLevel: RiskLevel = highRiskPattern.test(normalized) ? "high" : "normal";
  let spread = spreadById("single-card");
  let reason = "这个问题适合先用一张牌做自我反思，抓住当下最重要的提醒。";

  if (choicePattern.test(normalized)) {
    spread = spreadById("choice-advice");
    reason = "你的问题包含选择或比较语言，选择建议牌阵能分别看见两个方向和决策提醒。";
  } else if (timelinePattern.test(normalized)) {
    spread = spreadById("past-present-future");
    reason = "你的问题有时间线和发展感，过去 / 现在 / 未来牌阵能帮助你理解脉络。";
  } else if (relationshipPattern.test(normalized)) {
    spread = spreadById("relationship");
    reason = "你的问题聚焦关系、沟通或相处，关系牌阵能把双方状态、阻碍和建议拆开看。";
  } else if (careerPattern.test(normalized)) {
    spread = spreadById("career-study");
    reason = "你的问题和工作、学习或项目推进有关，事业 / 学习牌阵更适合看资源、挑战、机会和下一步。";
  }

  if (riskLevel === "high") {
    reason += " 这个问题也涉及高影响领域，解读会保持在娱乐和自我反思范围内。";
  }

  return {
    spread,
    deckStyle: deckStyles[0],
    reason,
    riskLevel
  };
}
