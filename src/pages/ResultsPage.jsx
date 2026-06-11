import { useState } from 'react';
import { SallyBunny, KokoBunny } from '../components/Bunnies';
import { SpeechBubble, QuestionTypeBadge } from '../components/UI';

export default function ResultsPage({ questions, answers, confirmed, onRestart }) {
  const [showAll, setShowAll] = useState(false);

  const attempted = Object.keys(confirmed).length;
  const correct = Object.entries(confirmed).filter(([i]) => answers[i] === questions[i]?.answer).length;
  const incorrect = attempted - correct;
  const skipped = questions.length - attempted;
  const pct = attempted > 0 ? Math.round((correct / questions.length) * 100) : 0;
  const neetScore = correct * 4 - incorrect * 1;
  const maxScore = questions.length * 4;

  let sallyMsg, kokoMsg, sallyExp;
  if (pct >= 80) {
    sallyMsg = `${correct}/${questions.length} — NEET-topper material, Doc! 🎉`;
    kokoMsg = 'Barely had to help! Keep revising and 720 is yours. 🔥';
    sallyExp = 'wink';
  } else if (pct >= 50) {
    sallyMsg = `${correct}/${questions.length} — Solid effort, Doc! 💪 Getting there!`;
    kokoMsg = "Review the red ones below — I've flagged the NCERT topics to revisit. 📚";
    sallyExp = 'happy';
  } else {
    sallyMsg = `${correct}/${questions.length} — It's okay, Doc! NEET prep is a marathon. 🌱`;
    kokoMsg = "Check the explanations — each one points to the NCERT section. You'll get there! 😊";
    sallyExp = 'happy';
  }

  const weakChapters = {};
  Object.entries(confirmed).forEach(([i]) => {
    if (answers[i] !== questions[i]?.answer) {
      const ch = questions[i].chapter;
      weakChapters[ch] = (weakChapters[ch] || 0) + 1;
    }
  });
  const sortedWeak = Object.entries(weakChapters).sort((a, b) => b[1] - a[1]);

  return (
    <div className="page-container">
      <h2 style={{ textAlign: 'center', fontSize: 24, fontWeight: 900, color: 'var(--blue-700)', marginBottom: 4 }}>
        Quiz Complete!
      </h2>

      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div className="score-ring" style={{ background: `conic-gradient(var(--blue-500) ${pct}%, var(--blue-50) ${pct}%)` }}>
          <div className="score-ring-inner">
            <div className="pct" style={{ fontSize: 28, fontWeight: 900, color: 'var(--blue-700)' }}>{pct}%</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{correct}/{questions.length}</div>
          </div>
        </div>
        <div className="score-stats">
          <span>NEET: <strong>{neetScore}/{maxScore}</strong></span>
          <span style={{ color: 'var(--green-text)' }}>✅ {correct}</span>
          <span style={{ color: 'var(--red-text)' }}>❌ {incorrect}</span>
          <span style={{ color: 'var(--text-muted)' }}>⏭ {skipped}</span>
        </div>
      </div>

      <div className="chat-row" style={{ marginBottom: 12 }}>
        <div className="chat-avatar"><SallyBunny size={38} expression={sallyExp} /></div>
        <SpeechBubble>{sallyMsg}</SpeechBubble>
      </div>
      <div className="chat-row right" style={{ marginBottom: 20 }}>
        <div className="chat-avatar"><KokoBunny size={38} expression="happy" /></div>
        <SpeechBubble color="var(--brown-100)">{kokoMsg}</SpeechBubble>
      </div>

      {sortedWeak.length > 0 && (
        <div style={{
          background: '#fff8f0', borderRadius: 14, padding: '12px 14px',
          marginBottom: 20, border: '1.5px solid #f0d6a8',
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#b8860b', marginBottom: 6 }}>📌 Chapters to Revise</div>
          {sortedWeak.map(([ch, count]) => (
            <div key={ch} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b5a42', padding: '3px 0' }}>
              <span>{ch}</span><span style={{ fontWeight: 700 }}>{count} wrong</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--blue-700)' }}>📋 Review</h3>
        <button onClick={() => setShowAll(!showAll)} className="btn-secondary" style={{ fontSize: 11, padding: '4px 12px', minHeight: 32 }}>
          {showAll ? 'Wrong Only' : 'Show All'}
        </button>
      </div>

      {questions.map((q, i) => {
        const userAns = answers[i];
        const wasConfirmed = confirmed[i];
        const isCorrectQ = wasConfirmed && userAns === q.answer;
        const wasSkipped = !wasConfirmed;
        if (!showAll && isCorrectQ) return null;

        return (
          <div key={i} className="review-card fade-in" style={{
            background: wasSkipped ? '#f9f9fb' : isCorrectQ ? 'var(--green-bg)' : '#fff5f5',
            borderColor: wasSkipped ? '#e0e0e0' : isCorrectQ ? '#b8e6b8' : '#f0b8b8',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{q.chapter}</span>
                <QuestionTypeBadge type={q.type} />
                {q.confidence === 'medium' && (
                  <span style={{ padding: '2px 6px', borderRadius: 10, fontSize: 9, fontWeight: 700, background: '#fef3c7', color: '#b45309' }}>VERIFY</span>
                )}
              </div>
              <span style={{ fontSize: 11, fontWeight: 700 }}>
                {wasSkipped ? '⏭ Skip' : isCorrectQ ? '✅' : '❌'}
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 6, lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              <strong>Q{i + 1}.</strong> {q.q}
            </div>
            {!wasSkipped && !isCorrectQ && (
              <div style={{ fontSize: 12, color: 'var(--red-text)', marginBottom: 3 }}>Yours: {q.options[userAns]}</div>
            )}
            <div style={{ fontSize: 12, color: 'var(--green-text)', fontWeight: 600 }}>✓ {q.options[q.answer]}</div>
            <div style={{ fontSize: 11.5, color: '#555', marginTop: 4, lineHeight: 1.6, paddingTop: 4, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
              {q.explanation}
            </div>
          </div>
        );
      })}

      <div style={{
        background: '#fef9f3', borderRadius: 12, padding: '10px 14px',
        marginTop: 16, border: '1px solid #ecddc8', fontSize: 11,
        color: '#8b7355', lineHeight: 1.6, textAlign: 'center',
      }}>
        AI-generated questions based on NCERT. Those marked
        <span style={{ padding: '1px 5px', borderRadius: 6, background: '#fef3c7', color: '#b45309', fontWeight: 700, fontSize: 9, margin: '0 3px' }}>VERIFY</span>
        — cross-check with your textbook.
      </div>

      <div style={{ textAlign: 'center', marginTop: 20, paddingBottom: 32 }}>
        <button onClick={onRestart} className="btn-primary">New Quiz 🔄</button>
      </div>
    </div>
  );
}
