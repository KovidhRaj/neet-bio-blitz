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
    <div style={{ textAlign: 'center', padding: '36px 16px', maxWidth: 580, margin: '0 auto' }}>
      <h1 style={{
        fontSize: 34, fontWeight: 900, color: 'var(--blue-700)',
        letterSpacing: '-0.5px', marginBottom: 4,
      }}>
        🧬 NEET Bio Blitz
      </h1>
      <p style={{
        color: 'var(--text-secondary)', fontSize: 13,
        marginBottom: 32, letterSpacing: 1.5, fontWeight: 600,
      }}>
        NCERT-BASED BIOLOGY QUIZ COMPANION
      </p>

      {/* Bunnies */}
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
        gap: 28, marginBottom: 28,
      }}>
        <div style={{ textAlign: 'center' }}>
          <SallyBunny size={95} expression="wink" speaking={step >= 1 && step < 3} />
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue-500)', marginTop: 6 }}>
            Sally
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Quiz Master</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <KokoBunny size={95} expression="happy" speaking={step >= 2} />
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--brown-500)', marginTop: 6 }}>
            Koko
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Hint Buddy</div>
        </div>
      </div>

      {/* Dialogue */}
      <div style={{ textAlign: 'left', minHeight: 220 }}>
        {step >= 1 && (
          <div className="fade-up" style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'flex-start' }}>
            <div style={{ minWidth: 38, flexShrink: 0 }}><SallyBunny size={38} expression="wink" /></div>
            <SpeechBubble direction="left">
              Hey there, <strong>Doc</strong>! 🩺 Welcome to <strong>NEET Bio Blitz</strong>!
              I'll be firing NCERT-based Biology MCQs at you — from Assertion-Reasoning to
              Match-the-Following, just like the real NEET paper. All 31 chapters, medium to
              tough. Ready to flex that brain?
            </SpeechBubble>
          </div>
        )}

        {step >= 2 && (
          <div className="fade-up" style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'flex-start', flexDirection: 'row-reverse' }}>
            <div style={{ minWidth: 38, flexShrink: 0 }}><KokoBunny size={38} expression="happy" /></div>
            <SpeechBubble direction="right" color="var(--brown-100)">
              And I'm <strong>Koko</strong>! 🤓 Your personal NCERT guide. Stuck on a
              question? Hit the hint button and I'll point you to the exact topic area
              without spoiling the answer. Let's crack 720, Doc!
            </SpeechBubble>
          </div>
        )}

        {step < 1 && (
          <div style={{ textAlign: 'center', paddingTop: 20 }}><TypingDots /></div>
        )}
      </div>

      {step >= 3 && (
        <button className="btn-primary fade-up" onClick={onStart}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          Let's Go! 🚀
        </button>
      )}
    </div>
  );
}
