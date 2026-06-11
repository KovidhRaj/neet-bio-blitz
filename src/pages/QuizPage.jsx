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
      console.error(e);
      setError(e.message || 'Failed to generate questions.');
      fetchedRef.current = false;
    }
    setLoading(false);
  }, [chapters, numQuestions]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // ── Loading state ──
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <SallyBunny size={85} expression="happy" speaking />
        <p style={{
          color: 'var(--blue-500)', fontWeight: 700, marginTop: 16, fontSize: 17,
        }}>
          Preparing your quiz, Doc...
        </p>
        <TypingDots />
        <div style={{ marginTop: 24 }}>
          <KokoBunny size={65} expression="thinking" />
          <p style={{ color: 'var(--brown-600)', fontSize: 13, marginTop: 8 }}>
            Koko is loading NCERT hints ✏️
          </p>
        </div>
        {/* Skeleton */}
        <div style={{ maxWidth: 500, margin: '30px auto 0', textAlign: 'left' }}>
          <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 60, marginBottom: 12 }} />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8 }} />
          ))}
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <SallyBunny size={80} expression="sad" />
        <p style={{ color: 'var(--red-text)', fontWeight: 600, marginTop: 16, maxWidth: 400, margin: '16px auto' }}>
          {error}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
          <button onClick={() => { fetchedRef.current = false; fetchQuestions(); }} className="btn-primary">
            Try Again
          </button>
          <button onClick={onFinish} className="btn-secondary">
            Back to Chapters
          </button>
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

  const handleConfirm = () => {
    setConfirmed((prev) => ({ ...prev, [current]: true }));
    setShowHint(false);
  };

  const handleNext = () => {
    setCurrent((c) => Math.min(c + 1, questions.length - 1));
    setShowHint(false);
  };

  const handlePrev = () => {
    setCurrent((c) => Math.max(c - 1, 0));
    setShowHint(false);
  };

  const handleFinish = () => {
    onShowResults(questions, answers, confirmed);
  };

  return (
    <div style={{ padding: '20px 16px', maxWidth: 660, margin: '0 auto' }}>
      {/* ── Top bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={onFinish} style={{
          background: 'none', border: 'none', fontSize: 20, color: 'var(--blue-500)',
          padding: '4px 8px',
        }}>
          ✕
        </button>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${((answeredCount) / questions.length) * 100}%` }}
          />
        </div>
        <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--blue-500)', whiteSpace: 'nowrap' }}>
          {current + 1} / {questions.length}
        </span>
      </div>

      {/* ── Chapter + Type badges ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{
          padding: '4px 14px', borderRadius: 20,
          background: 'var(--blue-50)', color: 'var(--blue-500)',
          fontSize: 12, fontWeight: 600,
        }}>
          📖 {q.chapter}
        </span>
        <QuestionTypeBadge type={q.type} />
        {q.confidence === 'medium' && (
          <span style={{
            padding: '3px 10px', borderRadius: 12, fontSize: 11,
            fontWeight: 700, background: '#fef3c7', color: '#b45309',
            letterSpacing: 0.3,
          }}>
            ⚠ VERIFY IN NCERT
          </span>
        )}
      </div>

      {/* ── Question card ── */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 20 }}>
        <div style={{ minWidth: 42, flexShrink: 0 }}>
          <SallyBunny
            size={42}
            expression={isConfirmed ? (isCorrect ? 'wink' : 'sad') : 'happy'}
          />
        </div>
        <div className="card" style={{ flex: 1, fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-line' }}>
          <strong style={{ color: 'var(--blue-700)' }}>Q{current + 1}.</strong>{' '}
          {q.q}
        </div>
      </div>

      {/* ── Options ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {q.options.map((opt, i) => {
          let bg = 'var(--blue-25)';
          let border = 'var(--blue-100)';
          let color = 'var(--text-primary)';
          let weight = 400;

          if (isConfirmed) {
            if (i === q.answer) {
              bg = 'var(--green-bg)'; border = 'var(--green-border)';
              color = 'var(--green-text)'; weight = 700;
            } else if (i === answers[current]) {
              bg = 'var(--red-bg)'; border = 'var(--red-border)';
              color = 'var(--red-text)';
            }
          } else if (answers[current] === i) {
            bg = 'var(--blue-50)'; border = 'var(--blue-500)';
            weight = 600;
          }

          return (
            <button
              key={i}
              disabled={isConfirmed}
              onClick={() => setAnswers((prev) => ({ ...prev, [current]: i }))}
              style={{
                padding: '13px 18px', borderRadius: 14, fontSize: 14,
                textAlign: 'left', background: bg, border: `2px solid ${border}`,
                color, fontWeight: weight, lineHeight: 1.5,
                whiteSpace: 'pre-line',
              }}
            >
              {opt}
              {isConfirmed && i === q.answer && ' ✅'}
              {isConfirmed && i === answers[current] && i !== q.answer && ' ❌'}
            </button>
          );
        })}
      </div>

      {/* ── Post-answer explanation ── */}
      {isConfirmed && (
        <div
          className="fade-up"
          style={{
            background: isCorrect ? 'var(--green-bg)' : '#fff8f0',
            borderRadius: 14, padding: '14px 18px', marginBottom: 16,
            border: `1.5px solid ${isCorrect ? '#b8e6b8' : '#f0d6a8'}`,
          }}
        >
          <div style={{
            fontWeight: 700, fontSize: 14, marginBottom: 6,
            color: isCorrect ? 'var(--green-text)' : '#b8860b',
          }}>
            {isCorrect ? '🎉 Nailed it, Doc!' : '😅 Not quite, Doc!'}
          </div>
          <div style={{ fontSize: 13.5, color: '#444', lineHeight: 1.65 }}>
            {q.explanation}
          </div>
        </div>
      )}

      {/* ── Hint button ── */}
      {!isConfirmed && (
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <button
            onClick={() => setShowHint(!showHint)}
            style={{
              padding: '8px 24px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              background: showHint ? 'var(--brown-400)' : 'var(--brown-100)',
              color: showHint ? '#fff' : 'var(--brown-600)',
              border: '1.5px solid var(--brown-400)',
            }}
          >
            {showHint ? 'Hide Hint' : '🤓 Ask Koko for a Hint'}
          </button>
        </div>
      )}

      {showHint && !isConfirmed && (
        <div className="fade-up" style={{
          display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 16,
        }}>
          <div style={{ minWidth: 38, flexShrink: 0 }}>
            <KokoBunny size={38} expression="thinking" speaking />
          </div>
          <SpeechBubble direction="left" color="var(--brown-100)">
            <span style={{ color: 'var(--brown-600)' }}>💡 {q.hint}</span>
          </SpeechBubble>
        </div>
      )}

      {/* ── Navigation ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginTop: 12, gap: 8,
      }}>
        <button
          disabled={current === 0}
          onClick={handlePrev}
          className="btn-secondary"
          style={{ opacity: current === 0 ? 0.4 : 1 }}
        >
          ← Prev
        </button>

        <div style={{ display: 'flex', gap: 8 }}>
          {/* Confirm button */}
          {hasSelected && !isConfirmed && (
            <button onClick={handleConfirm} className="btn-primary" style={{ padding: '10px 28px', fontSize: 14 }}>
              Lock Answer 🔒
            </button>
          )}

          {/* Next / Skip */}
          {current < questions.length - 1 && (isConfirmed || !hasSelected) && (
            <button onClick={handleNext} className="btn-secondary">
              {isConfirmed ? 'Next →' : 'Skip →'}
            </button>
          )}

          {/* Finish */}
          {current === questions.length - 1 && isConfirmed && (
            <button
              onClick={handleFinish}
              style={{
                padding: '10px 28px', borderRadius: 30, fontSize: 14, fontWeight: 700,
                background: 'linear-gradient(135deg, #5cb85c, #7ed67e)',
                color: '#fff', border: 'none',
              }}
            >
              See Results 🏆
            </button>
          )}
        </div>
      </div>

      {/* ── Quick nav dots ── */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 6,
        marginTop: 20, flexWrap: 'wrap',
      }}>
        {questions.map((_, i) => {
          let bg = 'var(--blue-100)';
          if (confirmed[i]) {
            bg = answers[i] === questions[i].answer ? 'var(--green-border)' : 'var(--red-border)';
          } else if (i === current) {
            bg = 'var(--blue-500)';
          }
          return (
            <button
              key={i}
              onClick={() => { setCurrent(i); setShowHint(false); }}
              style={{
                width: 28, height: 28, borderRadius: '50%', border: 'none',
                background: bg, color: '#fff', fontSize: 11, fontWeight: 700,
                opacity: i === current ? 1 : 0.7,
              }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
