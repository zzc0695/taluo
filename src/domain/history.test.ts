import { describe, expect, it } from "vitest";
import { createHistoryStore, type SavedReading } from "./history";

function reading(id: string): SavedReading {
  return {
    id,
    createdAt: `2026-06-11T10:00:0${id}.000Z`,
    question: `问题 ${id}`,
    spreadId: "single-card",
    deckStyleId: "classic-rider-waite",
    summary: `摘要 ${id}`,
    drawnCards: [],
    aiResult: {
      summary: `摘要 ${id}`,
      overview: "概览",
      advice: ["建议一", "建议二"],
      cards: [],
      caution: "提醒"
    }
  };
}

describe("history store", () => {
  it("keeps only the latest five readings, newest first", () => {
    const storage = window.localStorage;
    storage.clear();
    const store = createHistoryStore(storage);

    ["1", "2", "3", "4", "5", "6"].forEach((id) => store.saveReading(reading(id)));

    expect(store.listReadings().map((item) => item.id)).toEqual(["6", "5", "4", "3", "2"]);
  });

  it("deletes one reading and clears all readings", () => {
    const storage = window.localStorage;
    storage.clear();
    const store = createHistoryStore(storage);
    store.saveReading(reading("1"));
    store.saveReading(reading("2"));

    store.deleteReading("1");
    expect(store.listReadings().map((item) => item.id)).toEqual(["2"]);

    store.clearReadings();
    expect(store.listReadings()).toEqual([]);
  });

  it("handles unavailable storage without throwing", () => {
    const storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      }
    } as unknown as Storage;
    const store = createHistoryStore(storage);

    expect(() => store.saveReading(reading("1"))).not.toThrow();
    expect(store.listReadings()).toEqual([]);
  });
});
