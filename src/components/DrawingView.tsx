import { useEffect, useState } from "react";
import type { ReadingContext } from "../App";
import { drawNextCard, isDrawComplete, settleFocusedCard, type DrawSession } from "../domain/draw";

const SHUFFLE_DELAY = import.meta.env.MODE === "test" ? 10 : 1000;
const FOCUS_DELAY = import.meta.env.MODE === "test" ? 120 : 800;

interface DrawingViewProps {
  context: ReadingContext;
  session: DrawSession;
  isGenerating: boolean;
  onSessionChange(session: DrawSession): void;
  onGenerate(): void;
}

export function DrawingView({ context, session, isGenerating, onSessionChange, onGenerate }: DrawingViewProps) {
  const [isShuffling, setIsShuffling] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsShuffling(false), SHUFFLE_DELAY);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!session.focusedCard) return;
    const timer = window.setTimeout(() => onSessionChange(settleFocusedCard(session)), FOCUS_DELAY);
    return () => window.clearTimeout(timer);
  }, [onSessionChange, session]);

  const canDraw = !isShuffling && session.status === "ready";
  const complete = session.status === "complete" && isDrawComplete(session);

  return (
    <section className="drawing-view">
      <div className="section-heading">
        <p className="eyebrow">Shuffle and draw</p>
        <h2>{context.spread.name}</h2>
        <p>
          已抽取 {session.drawnCards.length} / {context.spread.cardCount}
        </p>
      </div>

      <div className={`deck-stage ${isShuffling ? "is-shuffling" : ""}`} aria-label="洗牌区域">
        {Array.from({ length: 7 }).map((_, index) => (
          <span key={index} className="deck-card" style={{ "--i": index } as React.CSSProperties} />
        ))}
      </div>

      {session.focusedCard && (
        <div className="focus-layer" data-testid="focused-card" aria-live="polite">
          <div className={`focus-card ${session.focusedCard.orientation}`}>
            <span>{session.focusedCard.position.label}</span>
            <strong>{session.focusedCard.card.name}</strong>
            <small>{session.focusedCard.orientation === "upright" ? "正位" : "逆位"}</small>
          </div>
        </div>
      )}

      <div className="spread-board" aria-label="牌阵">
        {context.spread.positions.map((position, index) => {
          const drawn = session.drawnCards[index];
          return (
            <div className="spread-slot" key={position.label}>
              <span>{position.label}</span>
              {drawn ? <strong>{drawn.card.name}</strong> : <em>等待抽取</em>}
            </div>
          );
        })}
      </div>

      <div className="action-row">
        {session.status === "focused" && (
          <button type="button" className="primary-button" disabled>
            牌面落位中
          </button>
        )}
        {!complete && session.status !== "focused" && (
          <button type="button" className="primary-button" disabled={!canDraw} onClick={() => onSessionChange(drawNextCard(session))}>
            {isShuffling ? "洗牌中" : "抽取下一张"}
          </button>
        )}
        {complete && (
          <button type="button" className="primary-button" onClick={onGenerate} disabled={isGenerating}>
            {isGenerating ? "生成中" : "生成解读"}
          </button>
        )}
      </div>
    </section>
  );
}
