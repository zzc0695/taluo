import { useMemo, useState } from "react";
import { buildAiRequest, createFallbackResult, normalizeAiResult, type AiResult } from "./domain/ai";
import { createDrawSession, type DrawSession, type PositionedDrawnCard } from "./domain/draw";
import { createHistoryStore, type SavedReading } from "./domain/history";
import { recommendReading, type ReadingRecommendation } from "./domain/recommendation";
import { deckStyles, getDeckStyle, getSpread, spreads, tarotCards, type DeckStyle, type Spread } from "./domain/tarot";
import { DrawingView } from "./components/DrawingView";
import { HistoryView } from "./components/HistoryView";
import { QuestionView } from "./components/QuestionView";
import { RecommendationView } from "./components/RecommendationView";
import { ResultView } from "./components/ResultView";

type View = "question" | "recommendation" | "drawing" | "result" | "history";

export interface ReadingContext {
  question: string;
  spread: Spread;
  deckStyle: DeckStyle;
  recommendation: ReadingRecommendation;
  drawnCards: PositionedDrawnCard[];
  aiResult: AiResult | null;
}

function createId(): string {
  return `reading-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const historyStore = useMemo(() => createHistoryStore(window.localStorage), []);
  const [view, setView] = useState<View>("question");
  const [question, setQuestion] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [context, setContext] = useState<ReadingContext | null>(null);
  const [session, setSession] = useState<DrawSession | null>(null);
  const [readings, setReadings] = useState<SavedReading[]>(() => historyStore.listReadings());
  const [saveMessage, setSaveMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  function recommend() {
    const trimmed = question.trim();
    if (!trimmed) {
      setQuestionError("请先输入一个你想探索的问题。");
      return;
    }
    const recommendation = recommendReading(trimmed);
    setQuestionError("");
    setContext({
      question: trimmed,
      spread: recommendation.spread,
      deckStyle: recommendation.deckStyle,
      recommendation,
      drawnCards: [],
      aiResult: null
    });
    setView("recommendation");
  }

  function updateSpread(spreadId: string) {
    if (!context) return;
    setContext({ ...context, spread: getSpread(spreadId) });
  }

  function updateDeckStyle(deckStyleId: string) {
    if (!context) return;
    setContext({ ...context, deckStyle: getDeckStyle(deckStyleId) });
  }

  function startDrawing() {
    if (!context) return;
    setSession(createDrawSession(context.spread, tarotCards));
    setView("drawing");
  }

  async function generateReading() {
    if (!context || !session) return;
    const drawnCards = session.drawnCards;
    const payload = buildAiRequest({
      question: context.question,
      spread: context.spread,
      deckStyle: context.deckStyle,
      drawnCards,
      riskLevel: context.recommendation.riskLevel,
      reason: context.recommendation.reason
    });
    setIsGenerating(true);
    try {
      const response = await fetch("/api/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      setContext({
        ...context,
        drawnCards,
        aiResult: normalizeAiResult(data.result)
      });
    } catch {
      setContext({
        ...context,
        drawnCards,
        aiResult: createFallbackResult({
          question: context.question,
          spread: context.spread,
          deckStyle: context.deckStyle,
          drawnCards,
          riskLevel: context.recommendation.riskLevel,
          reason: context.recommendation.reason
        })
      });
    } finally {
      setIsGenerating(false);
      setView("result");
    }
  }

  function saveReading() {
    if (!context?.aiResult) return;
    const reading: SavedReading = {
      id: createId(),
      createdAt: new Date().toISOString(),
      question: context.question,
      spreadId: context.spread.id,
      deckStyleId: context.deckStyle.id,
      summary: context.aiResult.summary,
      drawnCards: context.drawnCards,
      aiResult: context.aiResult
    };
    const result = historyStore.saveReading(reading);
    setSaveMessage(result.ok ? "已保存到本机最近记录。" : result.message ?? "保存失败。");
    setReadings(historyStore.listReadings());
  }

  function openSaved(reading: SavedReading) {
    const spread = getSpread(reading.spreadId);
    const deckStyle = getDeckStyle(reading.deckStyleId);
    const recommendation = recommendReading(reading.question);
    setContext({
      question: reading.question,
      spread,
      deckStyle,
      recommendation,
      drawnCards: reading.drawnCards,
      aiResult: reading.aiResult
    });
    setView("result");
  }

  function deleteSaved(id: string) {
    historyStore.deleteReading(id);
    setReadings(historyStore.listReadings());
  }

  function clearHistory() {
    historyStore.clearReadings();
    setReadings([]);
  }

  function startOver() {
    setQuestion("");
    setQuestionError("");
    setContext(null);
    setSession(null);
    setSaveMessage("");
    setView("question");
  }

  return (
    <main className="app-shell">
      <nav className="topbar" aria-label="主导航">
        <button type="button" className="brand-button" onClick={startOver}>
          AI Tarot
        </button>
        <button type="button" className="ghost-button" onClick={() => setView("history")}>
          近期记录
        </button>
      </nav>

      {view === "question" && (
        <QuestionView question={question} error={questionError} onQuestionChange={setQuestion} onRecommend={recommend} />
      )}

      {view === "recommendation" && context && (
        <RecommendationView
          context={context}
          spreads={spreads}
          deckStyles={deckStyles}
          onSpreadChange={updateSpread}
          onDeckStyleChange={updateDeckStyle}
          onStartDrawing={startDrawing}
        />
      )}

      {view === "drawing" && context && session && (
        <DrawingView
          context={context}
          session={session}
          onSessionChange={setSession}
          onGenerate={generateReading}
          isGenerating={isGenerating}
        />
      )}

      {view === "result" && context?.aiResult && (
        <ResultView context={context} onSave={saveReading} onStartOver={startOver} saveMessage={saveMessage} />
      )}

      {view === "history" && (
        <HistoryView readings={readings} onOpen={openSaved} onDelete={deleteSaved} onClear={clearHistory} onStart={startOver} />
      )}
    </main>
  );
}
