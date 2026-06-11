export function SpeechBubble({ children, direction = 'left', color }) {
  const bg = color || 'var(--white)';
  return (
    <div className="speech-bubble" style={{ background: bg }}>
      {children}
    </div>
  );
}

export function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center', padding: '8px 0' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 8, height: 8, borderRadius: '50%',
            background: 'var(--blue-400)', display: 'inline-block',
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </span>
  );
}

export function QuestionTypeBadge({ type }) {
  const labels = {
    standard: 'MCQ',
    assertion_reasoning: 'Assertion-Reason',
    match: 'Match',
    count_based: 'Count Based',
    identify_correct_incorrect: 'Identify Correct/Incorrect',
  };
  return (
    <span className={`type-badge ${type}`}>
      {labels[type] || 'MCQ'}
    </span>
  );
}
