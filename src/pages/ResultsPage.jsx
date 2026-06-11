import { useState } from 'react';
import { SallyBunny, KokoBunny } from '../components/Bunnies';
import { SpeechBubble, QuestionTypeBadge } from '../components/UI';

export default function ResultsPage({ questions, answers, confirmed, onRestart }) {
  const [showAll, setShowAll] = useState(false);

  const attempted = Object.keys(confirmed).length;
  const correct = Object.entries(confirmed)
    .filter(([i]) => answers[i] === questions[i]?.answer)
    .length;
  const incorrect = attempted - correct;
  const skipped = questions.length - attempted;
  const pct = attempted > 0 ? Math.round((correct / questions.length) * 100) : 0;

  // NEET-style marking: +4 correct, -1 incorrect
  const neetScore = correct * 4 - incorrect * 1;
  const maxScore = questions.length * 4;

  let sallyMsg, kokoMsg, sallyExp;
  if (pct >= 80) {
    sallyMsg = `${correct}/${questions.length} — That's NEET-topper material, Doc! 🎉 You crushed it!`;
    kokoMsg = 'I barely had to help! Keep revising these chapters and 720 is yours. 🔥';
    sallyExp = 'wink';
  } else if (pct >= 50) {
    sallyMsg = `${correct}/${questions.length} — Solid effort, Doc! 💪 You're building a strong foundation.`;
    kokoMsg = "Review the red ones below — I've marked the NCERT topics you should revisit. 📚";
    sallyExp = 'happy';
  } else {
    sallyMsg = `${correct}/${questions.length} — It's okay, Doc! NEET prep is a marathon, not a sprint. 🌱`;
    kokoMsg = "Focus on the explanations below. Each one points to the exact NCERT section. You'll get there! 😊";
    sallyExp = 'happy';
  }

  // Group wrong answers by chapter for targeted revision
  const weakChapters = {};
  Object.entries(confirmed).forEach(([i, _]) => {
    if (answers[i] !== questions[i]?.answer) {
      const ch = questions[i].chapter;
      weakChapters[ch] = (weakChapters[ch] || 0) + 1;
    }
  });
  const sortedWeak = Object.entries(weakChapters).sort((a, b) => b[1] - a[1]);

  return (
    <div style={{ padding: '24px 16px', maxWidth: 660, margin: '0 auto' }}>
      <h2 style={{
        textAlign: 'center', fontSize: 26, fontWeight: 900,
        color: 'var(--blue-700)', marginBottom: 6,
      }}>
        Quiz Complete!
      </h2>

      {/* ── Score ring ── */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{
          width: 130, height: 130, borderRadius: '50%', margin: '16px auto',
          background: `conic-gradient(var(--blue-500) ${pct}%, var(--blue-50) ${pct}%)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            width: 108, height: 108, borderRadius: '50%', background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column',
          }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--blue-700)' }}>{pct}%</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{correct}/{questions.length}</div>
          </div>
        </div>

        {/* NEET-style score */}
        <div style={{
          display: 'inline-flex', gap: 20, padding: '10px 24px',
          background: 'var(--blue-50)', borderRadius: 30,
          fontSize: 13, fontWeight: 600, color: 'var(--blue-700)',
        }}>
          <span>NEET Score: <strong>{neetScore}/{maxScore}</strong></span>
          <span style={{ color: 'var(--green-text)' }}>✅ {correct}</span>
          <span style={{ color: 'var(--red-text)' }}>❌ {incorrect}</span>
          <span style={{ color: 'var(--text-muted)' }}>⏭ {skipped}</span>
        </div>
      </div>

      {/* ── Bunny messages ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'flex-start' }}>
        <div style={{ minWidth: 42, flexShrink: 0 }}>
          <SallyBunny size={42} expression={sallyExp} />
        </div>
        <SpeechBubble direction="left">{sallyMsg}</SpeechBubble>
      </div>
      <div style={{
        display: 'flex', gap: 10, marginBottom: 24,
        alignItems: 'flex-start', flexDirection: 'row-reverse',
      }}>
        <div style={{ minWidth: 42, flexShrink: 0 }}>
          <KokoBunny size={42} expression="happy" />
        </div>
        <SpeechBubble direction="right" color="var(--brown-100)">
          {kokoMsg}
        </SpeechBubble>
      </div>

      {/* ── Weak chapters ── */}
      {sortedWeak.length > 0 && (
        <div style={{
          background: '#fff8f0', borderRadius: 14, padding: '14px 18px',
          marginBottom: 24, border: '1.5px solid #f0d6a8',
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#b8860b', marginBottom: 8 }}>
            📌 Chapters to Revise
          </div>
          {sortedWeak.map(([ch, count]) => (
            <div key={ch} style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 13, color: '#6b5a42', padding: '4px 0',
            }}>
              <span>{ch}</span>
              <span style={{ fontWeight: 700 }}>{count} wrong</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Review ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 14,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--blue-700)' }}>
          📋 Full Review
        </h3>
        <button
          onClick={() => setShowAll(!showAll)}
          className="btn-secondary"
          style={{ fontSize: 12, padding: '5px 14px' }}
        >
          {showAll ? 'Show Wrong Only' : 'Show All'}
        </button>
      </div>

      {questions.map((q, i) => {
        const userAns = answers[i];
        const wasConfirmed = confirmed[i];
        const isCorrectQ = wasConfirmed && userAns === q.answer;
        const wasSkipped = !wasConfirmed;

        if (!showAll && isCorrectQ) return null;

        return (
          <div
            key={i}
            className="fade-in"
            style={{
              background: wasSkipped ? '#f9f9fb' : isCorrectQ ? 'var(--green-bg)' : '#fff5f5',
              borderRadius: 14, padding: '14px 16px', marginBottom: 10,
              border: `1.5px solid ${wasSkipped ? '#e0e0e0' : isCorrectQ ? '#b8e6b8' : '#f0b8b8'}`,
            }}
          >
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6,
            }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {q.chapter}
                </span>
                <QuestionTypeBadge type={q.type} />
                {q.confidence === 'medium' && (
                  <span style={{
                    padding: '2px 8px', borderRadius: 10, fontSize: 10,
                    fontWeight: 700, background: '#fef3c7', color: '#b45309',
                  }}>
                    VERIFY
                  </span>
                )}
              </div>
              <span style={{ fontSize: 12, fontWeight: 700 }}>
                {wasSkipped ? '⏭ Skipped' : isCorrectQ ? '✅ Correct' : '❌ Wrong'}
              </span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              <strong>Q{i + 1}.</strong> {q.q}
            </div>
            {!wasSkipped && !isCorrectQ && (
              <div style={{ fontSize: 13, color: 'var(--red-text)', marginBottom: 4 }}>
                Your answer: {q.options[userAns]}
              </div>
            )}
            <div style={{ fontSize: 13, color: 'var(--green-text)', fontWeight: 600 }}>
              Correct: {q.options[q.answer]}
            </div>
            <div style={{
              fontSize: 12.5, color: '#555', marginTop: 6,
              lineHeight: 1.6, paddingTop: 6,
              borderTop: '1px solid rgba(0,0,0,0.06)',
            }}>
              {q.explanation}
            </div>
          </div>
        );
      })}

      {/* ── Disclaimer ── */}
      <div style={{
        background: '#fef9f3', borderRadius: 12, padding: '12px 16px',
        marginTop: 20, border: '1px solid #ecddc8', fontSize: 12,
        color: '#8b7355', lineHeight: 1.6, textAlign: 'center',
      }}>
        Questions are AI-generated based on NCERT content. Questions marked with
        <span style={{
          padding: '1px 6px', borderRadius: 6, background: '#fef3c7',
          color: '#b45309', fontWeight: 700, fontSize: 10, margin: '0 4px',
        }}>VERIFY</span>
        have lower confidence — cross-check with your NCERT textbook.
        Always treat your textbook as the final authority.
      </div>

      {/* ── Actions ── */}
      <div style={{ textAlign: 'center', marginTop: 28, paddingBottom: 40 }}>
        <button onClick={onRestart} className="btn-primary">
          New Quiz 🔄
        </button>
      </div>
    </div>
  );
}
