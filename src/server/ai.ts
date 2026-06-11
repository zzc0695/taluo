import type { AiRequestPayload } from "../domain/ai";

export function formatReadingPrompt(payload: AiRequestPayload): string {
  return [
    "你是一个面向塔罗初学者的温和解读助手。",
    payload.safetyInstructions,
    "请严格输出 JSON，不要添加 Markdown。",
    `结构化上下文：${JSON.stringify(payload.context)}`
  ].join("\n\n");
}
