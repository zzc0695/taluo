import type { ReadingContext } from "../App";
import type { DeckStyle, Spread } from "../domain/tarot";

interface RecommendationViewProps {
  context: ReadingContext;
  spreads: Spread[];
  deckStyles: DeckStyle[];
  onSpreadChange(spreadId: string): void;
  onDeckStyleChange(deckStyleId: string): void;
  onStartDrawing(): void;
}

export function RecommendationView({
  context,
  spreads,
  deckStyles,
  onSpreadChange,
  onDeckStyleChange,
  onStartDrawing
}: RecommendationViewProps) {
  return (
    <section className="panel-view">
      <div className="section-heading">
        <p className="eyebrow">Recommended spread</p>
        <h2>{context.spread.name}</h2>
        <p>{context.recommendation.reason}</p>
      </div>
      <div className="control-grid">
        <label>
          牌阵
          <select value={context.spread.id} onChange={(event) => onSpreadChange(event.target.value)}>
            {spreads.map((spread) => (
              <option key={spread.id} value={spread.id}>
                {spread.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          牌面风格
          <select value={context.deckStyle.id} onChange={(event) => onDeckStyleChange(event.target.value)}>
            {deckStyles.map((deckStyle) => (
              <option key={deckStyle.id} value={deckStyle.id}>
                {deckStyle.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="spread-preview">
        {context.spread.positions.map((position, index) => (
          <div className="position-token" key={position.label}>
            <span>{index + 1}</span>
            <strong>{position.label}</strong>
            <small>{position.meaning}</small>
          </div>
        ))}
      </div>
      <button type="button" className="primary-button" onClick={onStartDrawing}>
        开始洗牌
      </button>
    </section>
  );
}
