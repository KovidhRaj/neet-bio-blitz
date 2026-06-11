import { useState } from 'react';
import { SallyBunny, KokoBunny } from '../components/Bunnies';
import { SpeechBubble } from '../components/UI';
import { CHAPTERS } from '../data';

export default function ChapterSelectPage({ onStartQuiz }) {
  const [selected, setSelected] = useState([]);
  const [numQ, setNumQ] = useState(10);

  const toggle = (ch) => {
    setSelected((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  };

  const selectAll = (cls) => {
    const all = CHAPTERS[cls];
    const allSelected = all.every((c) => selected.includes(c));
    setSelected((prev) =>
      allSelected
        ? prev.filter((c) => !all.includes(c))
        : [...new Set([...prev, ...all])]
    );
  };

  return (
    <div style={{ padding: '24px 16px', maxWidth: 660, margin: '0 auto' }}>
      {/* Sally intro */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 24 }}>
        <div style={{ minWidth: 44, flexShrink: 0 }}>
          <SallyBunny size={44} expression="happy" />
        </div>
        <SpeechBubble direction="left">
          Pick your battleground, Doc! 🎯 Mix Class 11 and 12 chapters.
          I'll generate fresh NEET-style MCQs each time — no two quizzes alike.
        </SpeechBubble>
      </div>

      {/* Chapter lists */}
      {Object.entries(CHAPTERS).map(([cls, chapters]) => {
        const allSel = chapters.every((c) => selected.includes(c));
        return (
          <div key={cls} style={{ marginBottom: 22 }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 10,
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--blue-700)' }}>{cls}</h3>
              <button
                onClick={() => selectAll(cls)}
                style={{
                  fontSize: 12, padding: '5px 14px', borderRadius: 20,
                  background: allSel ? 'var(--blue-500)' : 'var(--blue-50)',
                  color: allSel ? '#fff' : 'var(--blue-500)',
                  border: '1.5px solid var(--blue-500)', fontWeight: 600,
                }}
              >
                {allSel ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {chapters.map((ch, i) => (
                <button
                  key={ch}
                  onClick={() => toggle(ch)}
                  className={`chapter-pill ${selected.includes(ch) ? 'selected' : ''}`}
                >
                  {i + 1}. {ch}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {/* Question count */}
      <div style={{
        background: 'var(--brown-50)', borderRadius: 'var(--radius-md)',
        padding: '16px 20px', display: 'flex', alignItems: 'center',
        gap: 16, marginBottom: 24, flexWrap: 'wrap',
        border: '1.5px solid #ecddc8',
      }}>
        <div style={{ minWidth: 36, flexShrink: 0 }}>
          <KokoBunny size={40} expression="happy" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: 14, fontWeight: 700, color: 'var(--brown-600)', marginBottom: 8,
          }}>
            How many questions, Doc?
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[5, 10, 15, 20, 25].map((n) => (
              <button
                key={n}
                onClick={() => setNumQ(n)}
                style={{
                  padding: '7px 18px', borderRadius: 20, fontSize: 14, fontWeight: 700,
                  background: numQ === n ? 'var(--brown-400)' : '#fff',
                  color: numQ === n ? '#fff' : 'var(--brown-600)',
                  border: `1.5px solid ${numQ === n ? 'var(--brown-400)' : '#d4c4a8'}`,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start button */}
      <div style={{ textAlign: 'center' }}>
        <button
          disabled={selected.length === 0}
          onClick={() => onStartQuiz(selected, numQ)}
          className="btn-primary"
        >
          {selected.length === 0
            ? 'Select chapters to start'
            : `Start Quiz — ${selected.length} chapter${selected.length !== 1 ? 's' : ''}, ${numQ} Qs`}
        </button>
        {selected.length > 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
            Questions generated fresh by AI each time
          </p>
        )}
      </div>
    </div>
  );
}
