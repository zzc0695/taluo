import type { SavedReading } from "../domain/history";

interface HistoryViewProps {
  readings: SavedReading[];
  onOpen(reading: SavedReading): void;
  onDelete(id: string): void;
  onClear(): void;
  onStart(): void;
}

export function HistoryView({ readings, onOpen, onDelete, onClear, onStart }: HistoryViewProps) {
  return (
    <section className="panel-view">
      <div className="section-heading">
        <p className="eyebrow">Local history</p>
        <h2>最近五次解读</h2>
        <p>记录只保存在当前浏览器和设备中，清理浏览器数据后可能消失。</p>
      </div>
      {readings.length === 0 ? (
        <div className="empty-state">
          <p>还没有保存的解读。</p>
          <button type="button" className="primary-button" onClick={onStart}>
            开始一次解读
          </button>
        </div>
      ) : (
        <>
          <div className="history-list">
            {readings.map((reading) => (
              <article key={reading.id} className="history-item">
                <button type="button" onClick={() => onOpen(reading)}>
                  <strong>{reading.question}</strong>
                  <span>{new Date(reading.createdAt).toLocaleString()}</span>
                  <small>{reading.summary}</small>
                </button>
                <button type="button" className="danger-button" onClick={() => onDelete(reading.id)}>
                  删除
                </button>
              </article>
            ))}
          </div>
          <button type="button" className="ghost-button" onClick={onClear}>
            清空历史
          </button>
        </>
      )}
    </section>
  );
}
