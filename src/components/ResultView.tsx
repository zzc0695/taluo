import type { ReadingContext } from "../App";

interface ResultViewProps {
  context: ReadingContext;
  saveMessage: string;
  onSave(): void;
  onStartOver(): void;
}

export function ResultView({ context, saveMessage, onSave, onStartOver }: ResultViewProps) {
  const result = context.aiResult;
  if (!result) return null;

  return (
    <section className="panel-view result-view">
      <div className="section-heading">
        <p className="eyebrow">Reading result</p>
        <h2>{result.summary}</h2>
        <p>{result.caution}</p>
      </div>
      <div className="advice-list">
        {result.advice.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </div>
      <article className="reading-overview">{result.overview}</article>
      <div className="card-details">
        {context.drawnCards.map((drawn) => {
          const aiCard = result.cards.find((item) => item.cardId === drawn.card.id);
          return (
            <details key={`${drawn.card.id}-${drawn.index}`} open>
              <summary>
                {drawn.position.label}: {drawn.card.name}（{drawn.orientation === "upright" ? "正位" : "逆位"}）
              </summary>
              <p>{aiCard?.interpretation ?? drawn.card.beginnerMeaning}</p>
            </details>
          );
        })}
      </div>
      <div className="action-row">
        <button type="button" className="primary-button" onClick={onSave}>
          保存本次解读
        </button>
        <button type="button" className="ghost-button" onClick={onStartOver}>
          重新开始
        </button>
      </div>
      {saveMessage && <p className="status-message">{saveMessage}</p>}
    </section>
  );
}
