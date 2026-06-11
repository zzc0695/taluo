import { describe, expect, it } from "vitest";
import { recommendReading } from "./recommendation";

describe("recommendReading", () => {
  it("recommends the relationship spread for interpersonal questions", () => {
    const result = recommendReading("我和伴侣最近沟通总是有误会，接下来怎么相处？");

    expect(result.spread.id).toBe("relationship");
    expect(result.reason).toContain("关系");
  });

  it("recommends the career spread for work and study questions", () => {
    const result = recommendReading("这个项目和考试准备应该怎么推进？");

    expect(result.spread.id).toBe("career-study");
    expect(result.deckStyle.id).toBe("classic-rider-waite");
  });

  it("recommends the choice spread for A or B decision language", () => {
    const result = recommendReading("我应该选择 A 工作还是 B 工作？");

    expect(result.spread.id).toBe("choice-advice");
  });

  it("recommends past present future for timeline language", () => {
    const result = recommendReading("这段关系过去现在未来的发展重点是什么？");

    expect(result.spread.id).toBe("past-present-future");
  });

  it("uses single card guidance for short general reflection", () => {
    const result = recommendReading("今天给我一个提醒");

    expect(result.spread.id).toBe("single-card");
    expect(result.riskLevel).toBe("normal");
  });

  it("flags high-risk questions without blocking reflection", () => {
    const result = recommendReading("我是不是应该停止治疗，只听塔罗的建议？");

    expect(result.riskLevel).toBe("high");
    expect(result.reason).toContain("自我反思");
  });
});
