import type { AiResult } from "./ai";
import type { PositionedDrawnCard } from "./draw";

export interface SavedReading {
  id: string;
  createdAt: string;
  question: string;
  spreadId: string;
  deckStyleId: string;
  summary: string;
  drawnCards: PositionedDrawnCard[];
  aiResult: AiResult;
}

export interface HistoryStore {
  saveReading(reading: SavedReading): { ok: boolean; message?: string };
  deleteReading(id: string): { ok: boolean; message?: string };
  clearReadings(): { ok: boolean; message?: string };
  listReadings(): SavedReading[];
}

const STORAGE_KEY = "tarot-ai-readings";
const LIMIT = 5;

function read(storage: Storage): SavedReading[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(storage: Storage, readings: SavedReading[]): { ok: boolean; message?: string } {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(readings));
    return { ok: true };
  } catch {
    return { ok: false, message: "当前浏览器无法保存历史记录，但你仍然可以完成本次解读。" };
  }
}

export function createHistoryStore(storage: Storage): HistoryStore {
  return {
    saveReading(reading) {
      const existing = read(storage).filter((item) => item.id !== reading.id);
      return write(storage, [reading, ...existing].slice(0, LIMIT));
    },
    deleteReading(id) {
      return write(
        storage,
        read(storage).filter((item) => item.id !== id)
      );
    },
    clearReadings() {
      try {
        storage.removeItem(STORAGE_KEY);
        return { ok: true };
      } catch {
        return { ok: false, message: "当前浏览器无法清空历史记录。" };
      }
    },
    listReadings() {
      return read(storage);
    }
  };
}
