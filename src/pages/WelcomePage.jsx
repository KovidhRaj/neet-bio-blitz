import { useState, useEffect } from 'react';
import { SallyBunny, KokoBunny } from '../components/Bunnies';
import { SpeechBubble, TypingDots } from '../components/UI';

export default function WelcomePage({ onStart }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 600),
      setTimeout(() => setStep(2), 2400),
      setTimeout(() => setStep(3), 4200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="page-container" style={{ textAlign: 'center' }}>
      <h1 style={{
        fontSize: 32, fontWeight: 900, color: 'var(--blue-700)',
        letterSpacing: '-0.5px', marginBottom: 4,
      }}>
        🧬 NEET Bio Blitz
      </h1>
      <p style={{
        color: 'var(--text-secondary)', fontSize: 13,
        marginBottom: 28, letterSpacing: 1.5, fontWeight: 600,
      }}>
        NCERT-BASED BIOLOGY QUIZ COMPANION
      </p>

      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
        gap: 20, marginBottom: 24,
      }}>
        <div style={{ textAlign: 'center' }}>
          <SallyBunny size={80} expression="wink" speaking={step >= 1 && step < 3} />
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--blue-500)', marginTop: 4 }}>Sally</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Quiz Master</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <KokoBunny size={80} expression="happy" speaking={step >= 2} />
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--brown-500)', marginTop: 4 }}>Koko</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Hint Buddy</div>
        </div>
      </div>

      <div style={{ textAlign: 'left', minHeight: 180 }}>
        {step >= 1 && (
          <div className="chat-row fade-up">
            <div className="chat-avatar"><SallyBunny size={36} expression="wink" /></div>
            <SpeechBubble direction="left">
              Hey there, <strong>Doc</strong>! 🩺 Welcome to <strong>NEET Bio Blitz</strong>!
              I'll fire NCERT-based Biology MCQs — Assertion-Reasoning, Match-the-Following,
              all 31 chapters, medium to tough. Ready?
            </SpeechBubble>
          </div>
        )}

        {step >= 2 && (
          <div className="chat-row right fade-up">
            <div className="chat-avatar"><KokoBunny size={36} expression="happy" /></div>
            <SpeechBubble direction="right" color="var(--brown-100)">
              I'm <strong>Koko</strong>! 🤓 Stuck on a question? Hit the hint button
              and I'll point you to the exact NCERT topic. Let's crack 720, Doc!
            </SpeechBubble>
          </div>
        )}

        {step < 1 && (
          <div style={{ textAlign: 'center', paddingTop: 20 }}><TypingDots /></div>
        )}
      </div>

      {step >= 3 && (
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <button className="btn-primary fade-up" onClick={onStart}>
            Let's Go! 🚀
          </button>
        </div>
      )}
    </div>
  );
}
