export function SpeechBubble({ children, direction = 'left', color = '#fff' }) {
  return (
    <div style={{
      background: color,
      borderRadius: 18,
      padding: '14px 20px',
      position: 'relative',
      boxShadow: 'var(--shadow-md)',
      border: '2px solid var(--blue-100)',
      maxWidth: 440,
      fontSize: 15,
      lineHeight: 1.65,
      color: 'var(--text-primary)',
    }}>
      {children}
      <div style={{
        position: 'absolute',
        bottom: 18,
        [direction]: -12,
        width: 0,
        height: 0,
        borderTop: '10px solid transparent',
        borderBottom: '10px solid transparent',
        [direction === 'left' ? 'borderRight' : 'borderLeft']: `12px solid ${color}`,
      }} />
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
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'var(--blue-400)',
            display: 'inline-block',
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
