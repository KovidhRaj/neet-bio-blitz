import { useState, useEffect, useCallback, useRef } from 'react';
import { SallyBunny, KokoBunny } from '../components/Bunnies';
import { SpeechBubble, TypingDots, QuestionTypeBadge } from '../components/UI';

export default function QuizPage({ chapters, numQuestions, onFinish, onShowResults }) {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirmed, setConfirmed] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchedRef = useRef(false);

  const fetchQuestions = useCallback(async () => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapters, numQuestions }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.error || 'Server error');
      }
      const data = await resp.json();
      setQuestions(data.questions);
    } catch (e) {
      setError(e.message || 'Failed to generate questions.');
      fetchedRef.current = false;
    }
    setLoading(false);
  }, [chapters, numQuestions]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 50 }}>
        <SallyBunny size={75} expression="happy" speaking />
        <p style={{ color: 'var(--blue-500)', fontWeight: 700, marginTop: 14, fontSize: 16 }}>
          Preparing your quiz, Doc...
        </p>
        <TypingDots />
        <div style={{ marginTop: 20 }}>
          <KokoBunny size={55} expression="thinking" />
          <p style={{ color: 'var(--brown-600)', fontSize: 12, marginTop: 6 }}>Koko is loading hints ✏️</p>
        </div>
        <div style={{ maxWidth: 500, margin: '24px auto 0', textAlign: 'left' }}>
          <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 50, marginBottom: 12 }} />
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8 }} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 50 }}>
        <SallyBunny size={70} expression="sad" />
        <p style={{ color: 'var(--red-text)', fontWeight: 600, marginTop: 14, maxWidth: 360, margin: '14px auto' }}>{error}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
          <button onClick={() => { fetchedRef.current = false; fetchQuestions(); }} className="btn-primary">Try Again</button>
          <button onClick={onFinish} className="btn-secondary">Back to Chapters</button>
        </div>
      </div>
    );
  }

  if (!questions.length) return null;

  const q = questions[current];
  const hasSelected = answers[current] !== undefined;
  const isConfirmed = confirmed[current] === true;
  const isCorrect = isConfirmed && answers[current] === q.answer;
  const answeredCount = Object.keys(confirmed).length;

  return (
    <div className="page-container">
      {/* Progress bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <button onClick={onFinish} style={{ background: 'none', border: 'none', fontSize: 18, color: 'var(--blue-500)', padding: '4px 6px' }}>✕</button>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--blue-500)', whiteSpace: 'nowrap' }}>{current + 1}/{questions.length}</span>
      </div>

      {/* Badges */}
      <div className="badge-row">
        <span style={{ padding: '4px 12px', borderRadius: 20, background: 'var(--blue-50)', color: 'var(--blue-500)', fontSize: 11, fontWeight: 600 }}>📖 {q.chapter}</span>
        <QuestionTypeBadge type={q.type} />
        {q.confidence === 'medium' && (
          <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700, background: '#fef3c7', color: '#b45309' }}>⚠ VERIFY</span>
        )}
      </div>

      {/* Question */}
      <div className="chat-row" style={{ marginBottom: 16 }}>
        <div className="chat-avatar">
          <SallyBunny size={38} expression={isConfirmed ? (isCorrect ? 'wink' : 'sad') : 'happy'} />
        </div>
        <div className="card" style={{ flex: 1, fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-line' }}>
          <strong style={{ color: 'var(--blue-700)' }}>Q{current + 1}.</strong> {q.q}
        </div>
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
        {q.options.map((opt, i) => {
          let bg = 'var(--blue-25)', border = 'var(--blue-100)', color = 'var(--text-primary)', weight = 400;
          if (isConfirmed) {
            if (i === q.answer) { bg = 'var(--green-bg)'; border = 'var(--green-border)'; color = 'var(--green-text)'; weight = 700; }
            else if (i === answers[current]) { bg = 'var(--red-bg)'; border = 'var(--red-border)'; color = 'var(--red-text)'; }
          } else if (answers[current] === i) { bg = 'var(--blue-50)'; border = 'var(--blue-500)'; weight = 600; }
          return (
            <button key={i} disabled={isConfirmed}
              onClick={() => setAnswers(prev => ({ ...prev, [current]: i }))}
              className="option-btn"
              style={{ background: bg, borderColor: border, color, fontWeight: weight }}>
              {opt}
              {isConfirmed && i === q.answer && ' ✅'}
              {isConfirmed && i === answers[current] && i !== q.answer && ' ❌'}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {isConfirmed && (
        <div className="fade-up" style={{
          background: isCorrect ? 'var(--green-bg)' : '#fff8f0',
          borderRadius: 14, padding: '12px 14px', marginBottom: 14,
          border: `1.5px solid ${isCorrect ? '#b8e6b8' : '#f0d6a8'}`,
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, color: isCorrect ? 'var(--green-text)' : '#b8860b' }}>
            {isCorrect ? '🎉 Nailed it, Doc!' : '😅 Not quite, Doc!'}
          </div>
          <div style={{ fontSize: 13, color: '#444', lineHeight: 1.6 }}>{q.explanation}</div>
        </div>
      )}

      {/* Hint */}
      {!isConfirmed && (
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <button onClick={() => setShowHint(!showHint)} style={{
            padding: '8px 20px', borderRadius: 20, fontSize: 13, fontWeight: 600, minHeight: 40,
            background: showHint ? 'var(--brown-400)' : 'var(--brown-100)',
            color: showHint ? '#fff' : 'var(--brown-600)', border: '1.5px solid var(--brown-400)',
          }}>{showHint ? 'Hide Hint' : '🤓 Ask Koko'}</button>
        </div>
      )}

      {showHint && !isConfirmed && (
        <div className="chat-row fade-up" style={{ marginBottom: 14 }}>
          <div className="chat-avatar"><KokoBunny size={34} expression="thinking" speaking /></div>
          <SpeechBubble color="var(--brown-100)">
            <span style={{ color: 'var(--brown-600)' }}>💡 {q.hint}</span>
          </SpeechBubble>
        </div>
      )}

      {/* Navigation */}
      <div className="quiz-nav">
        <button disabled={current === 0} onClick={() => { setCurrent(c => c - 1); setShowHint(false); }}
          className="btn-secondary" style={{ opacity: current === 0 ? 0.4 : 1 }}>← Prev</button>
        <div style={{ display: 'flex', gap: 8 }}>
          {hasSelected && !isConfirmed && (
            <button onClick={() => { setConfirmed(prev => ({ ...prev, [current]: true })); setShowHint(false); }}
              className="btn-primary" style={{ padding: '10px 24px', fontSize: 14 }}>Lock 🔒</button>
          )}
          {current < questions.length - 1 && (isConfirmed || !hasSelected) && (
            <button onClick={() => { setCurrent(c => c + 1); setShowHint(false); }}
              className="btn-secondary">{isConfirmed ? 'Next →' : 'Skip →'}</button>
          )}
          {current === questions.length - 1 && isConfirmed && (
            <button onClick={() => onShowResults(questions, answers, confirmed)}
              style={{
                padding: '10px 24px', borderRadius: 30, fontSize: 14, fontWeight: 700,
                background: 'linear-gradient(135deg,#5cb85c,#7ed67e)', color: '#fff', border: 'none', minHeight: 44
              }}>
              Results 🏆</button>
          )}
        </div>
      </div>

      {/* Nav dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 16, flexWrap: 'wrap' }}>
        {questions.map((_, i) => {
          let bg = 'var(--blue-100)';
          if (confirmed[i]) bg = answers[i] === questions[i].answer ? 'var(--green-border)' : 'var(--red-border)';
          else if (i === current) bg = 'var(--blue-500)';
          return (
            <button key={i} onClick={() => { setCurrent(i); setShowHint(false); }}
              className="nav-dot" style={{ background: bg, opacity: i === current ? 1 : 0.7 }}>{i + 1}</button>
          );
        })}
      </div>
    </div>
  );
}
