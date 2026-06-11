import express from "express";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.PORT ?? 8787);

app.use(express.json({ limit: "1mb" }));

function normalizeResult(value) {
  const object = value && typeof value === "object" ? value : {};
  const advice = Array.isArray(object.advice) ? object.advice.filter((item) => typeof item === "string" && item.trim()) : [];
  while (advice.length < 2) {
    advice.push("把解读当作反思提示，而不是唯一答案。");
  }
  return {
    summary: typeof object.summary === "string" ? object.summary : "这次解读适合作为温和的自我反思。",
    overview: typeof object.overview === "string" ? object.overview : "请把牌面主题和现实信息一起考虑。",
    advice: advice.slice(0, 3),
    cards: Array.isArray(object.cards) ? object.cards : [],
    caution: typeof object.caution === "string" ? object.caution : "塔罗仅供娱乐和自我反思，不替代专业建议。"
  };
}

function fallbackFromPayload(payload) {
  const cards = payload?.context?.drawnCards ?? [];
  return {
    summary: "暂时使用固定牌义完成这次解读，你仍然可以从牌面主题里获得自我反思的线索。",
    overview: "AI 解读暂不可用。以下内容基于固定牌义、牌位和你输入的问题生成。",
    advice: [
      "先写下你最真实的担心和期待。",
      "选择一个今天就能完成的小行动。",
      "如果问题涉及重大决定，请结合现实信息和专业意见。"
    ],
    cards: cards.map((card) => ({
      cardId: card.cardId,
      position: card.position,
      interpretation: `${card.positionMeaning} ${card.beginnerMeaning} ${card.fixedMeaning}`
    })),
    caution: "塔罗仅供娱乐和自我反思，不替代专业建议，也不决定你的未来。"
  };
}

app.post("/api/reading", async (request, response) => {
  const payload = request.body;

  if (!process.env.OPENAI_API_KEY) {
    response.json({ source: "fallback", result: fallbackFromPayload(payload) });
    return;
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
      input: [
        {
          role: "system",
          content:
            "你是一个面向塔罗初学者的温和解读助手。严格输出 JSON，不要添加 Markdown。避免绝对预测和高影响决策建议。"
        },
        {
          role: "user",
          content: JSON.stringify(payload)
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "tarot_reading",
          schema: payload.responseSchema,
          strict: true
        }
      }
    });
    const text = result.output_text;
    const parsed = JSON.parse(text);
    response.json({ source: "ai", result: normalizeResult(parsed) });
  } catch (error) {
    console.error("AI reading failed:", error);
    response.json({ source: "fallback", result: fallbackFromPayload(payload) });
  }
});

app.listen(port, () => {
  console.log(`Tarot AI server listening on http://localhost:${port}`);
});
