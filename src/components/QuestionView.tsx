interface QuestionViewProps {
  question: string;
  error: string;
  onQuestionChange(question: string): void;
  onRecommend(): void;
}

const examples = ["感情沟通", "工作选择", "考试准备", "自我照顾"];

export function QuestionView({ question, error, onQuestionChange, onRecommend }: QuestionViewProps) {
  return (
    <section className="hero-view">
      <div className="moon-mark" aria-hidden="true" />
      <div className="hero-content">
        <p className="eyebrow">Beginner ritual reading</p>
        <h1>AI Tarot</h1>
        <p className="hero-copy">输入一个真实的问题，系统会为你推荐牌阵、洗牌、逐张抽取，并给出温和的反思建议。</p>
        <label className="question-label" htmlFor="question">
          你的问题
        </label>
        <textarea
          id="question"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          placeholder="例如：我最近和伴侣沟通卡住了，接下来可以怎么做？"
          rows={4}
        />
        {error && <p className="field-error">{error}</p>}
        <div className="example-row" aria-label="问题示例">
          {examples.map((item) => (
            <button key={item} type="button" onClick={() => onQuestionChange(item)}>
              {item}
            </button>
          ))}
        </div>
        <button type="button" className="primary-button" onClick={onRecommend}>
          推荐牌阵
        </button>
      </div>
    </section>
  );
}
