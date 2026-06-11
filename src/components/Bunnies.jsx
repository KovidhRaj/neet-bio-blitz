export function SallyBunny({ size = 100, expression = 'happy', speaking = false }) {
  return (
    <svg viewBox="0 0 120 160" width={size} height={size * 1.33}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}>
      {/* Ears */}
      <ellipse cx="42" cy="35" rx="14" ry="38" fill="#fff" stroke="#e0d6cf" strokeWidth="2"/>
      <ellipse cx="42" cy="35" rx="8" ry="28" fill="#ffb6c1"/>
      <ellipse cx="78" cy="35" rx="14" ry="38" fill="#fff" stroke="#e0d6cf" strokeWidth="2"/>
      <ellipse cx="78" cy="35" rx="8" ry="28" fill="#ffb6c1"/>
      {/* Head */}
      <circle cx="60" cy="80" r="36" fill="#fff" stroke="#e0d6cf" strokeWidth="2"/>
      {/* Cheeks */}
      <circle cx="38" cy="88" r="8" fill="#ffe0e6" opacity="0.7"/>
      <circle cx="82" cy="88" r="8" fill="#ffe0e6" opacity="0.7"/>
      {/* Eyes */}
      {expression === 'wink' ? (
        <>
          <ellipse cx="48" cy="76" rx="5" ry="5" fill="#3a3a5c"/>
          <path d="M68 76 Q73 72 78 76" stroke="#3a3a5c" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </>
      ) : (
        <>
          <ellipse cx="48" cy="76" rx="5" ry={expression === 'surprised' ? 7 : 5} fill="#3a3a5c"/>
          <ellipse cx="72" cy="76" rx="5" ry={expression === 'surprised' ? 7 : 5} fill="#3a3a5c"/>
        </>
      )}
      <circle cx="46" cy="74" r="2" fill="#fff"/>
      <circle cx="70" cy="74" r="2" fill="#fff"/>
      {/* Nose */}
      <ellipse cx="60" cy="86" rx="4" ry="3" fill="#ffb6c1"/>
      {/* Mouth */}
      {expression === 'happy' || expression === 'wink' ? (
        <path d="M54 92 Q60 99 66 92" stroke="#3a3a5c" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      ) : expression === 'surprised' ? (
        <ellipse cx="60" cy="95" rx="4" ry="5" fill="#3a3a5c"/>
      ) : (
        <path d="M54 94 Q60 90 66 94" stroke="#3a3a5c" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      )}
      {/* Whiskers */}
      <line x1="24" y1="82" x2="40" y2="86" stroke="#d4cec8" strokeWidth="1"/>
      <line x1="24" y1="90" x2="40" y2="90" stroke="#d4cec8" strokeWidth="1"/>
      <line x1="80" y1="86" x2="96" y2="82" stroke="#d4cec8" strokeWidth="1"/>
      <line x1="80" y1="90" x2="96" y2="90" stroke="#d4cec8" strokeWidth="1"/>
      {/* Bow */}
      <path d="M48 58 Q42 50 36 58 Q42 62 48 58Z" fill="var(--blue-400, #6BB5FF)"/>
      <path d="M48 58 Q54 50 60 58 Q54 62 48 58Z" fill="var(--blue-400, #6BB5FF)"/>
      <circle cx="48" cy="58" r="3" fill="var(--blue-500, #4A90D9)"/>
      {/* Body */}
      <ellipse cx="60" cy="135" rx="28" ry="22" fill="#fff" stroke="#e0d6cf" strokeWidth="2"/>
      {/* Speaking bubbles */}
      {speaking && (
        <g>
          <circle cx="100" cy="65" r="4" fill="var(--blue-400, #6BB5FF)" opacity="0.6">
            <animate attributeName="opacity" values="0.6;0.2;0.6" dur="1s" repeatCount="indefinite"/>
          </circle>
          <circle cx="108" cy="55" r="3" fill="var(--blue-400, #6BB5FF)" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1s" repeatCount="indefinite"/>
          </circle>
        </g>
      )}
    </svg>
  );
}

export function KokoBunny({ size = 100, expression = 'happy', speaking = false }) {
  return (
    <svg viewBox="0 0 120 160" width={size} height={size * 1.33}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}>
      {/* Ears */}
      <ellipse cx="42" cy="35" rx="14" ry="38" fill="#C4956A" stroke="#a67c52" strokeWidth="2"/>
      <ellipse cx="42" cy="35" rx="8" ry="28" fill="#e8c9a8"/>
      <ellipse cx="78" cy="35" rx="14" ry="38" fill="#C4956A" stroke="#a67c52" strokeWidth="2"/>
      <ellipse cx="78" cy="35" rx="8" ry="28" fill="#e8c9a8"/>
      {/* Head */}
      <circle cx="60" cy="80" r="36" fill="#C4956A" stroke="#a67c52" strokeWidth="2"/>
      {/* Face patch */}
      <ellipse cx="60" cy="88" rx="22" ry="18" fill="#deb88a"/>
      {/* Cheeks */}
      <circle cx="38" cy="88" r="8" fill="#e8a87c" opacity="0.5"/>
      <circle cx="82" cy="88" r="8" fill="#e8a87c" opacity="0.5"/>
      {/* Eyes */}
      <ellipse cx="48" cy="76" rx="5" ry="5" fill="#3a3a5c"/>
      <ellipse cx="72" cy="76" rx="5" ry="5" fill="#3a3a5c"/>
      <circle cx="46" cy="74" r="2" fill="#fff"/>
      <circle cx="70" cy="74" r="2" fill="#fff"/>
      {/* Glasses */}
      <circle cx="48" cy="76" r="10" fill="none" stroke="#5a4a3a" strokeWidth="2"/>
      <circle cx="72" cy="76" r="10" fill="none" stroke="#5a4a3a" strokeWidth="2"/>
      <line x1="58" y1="76" x2="62" y2="76" stroke="#5a4a3a" strokeWidth="2"/>
      {/* Nose */}
      <ellipse cx="60" cy="86" rx="4" ry="3" fill="#a67c52"/>
      {/* Mouth */}
      {expression === 'happy' ? (
        <path d="M54 92 Q60 99 66 92" stroke="#5a4a3a" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      ) : expression === 'thinking' ? (
        <path d="M56 94 Q62 94 64 91" stroke="#5a4a3a" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      ) : (
        <path d="M52 92 Q60 100 68 92" stroke="#5a4a3a" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      )}
      {/* Whiskers */}
      <line x1="24" y1="82" x2="38" y2="86" stroke="#a67c52" strokeWidth="1"/>
      <line x1="24" y1="90" x2="38" y2="90" stroke="#a67c52" strokeWidth="1"/>
      <line x1="82" y1="86" x2="96" y2="82" stroke="#a67c52" strokeWidth="1"/>
      <line x1="82" y1="90" x2="96" y2="90" stroke="#a67c52" strokeWidth="1"/>
      {/* Scarf */}
      <path d="M32 108 Q60 118 88 108 Q88 116 60 122 Q32 116 32 108Z" fill="var(--blue-500, #4A90D9)"/>
      <path d="M68 115 L74 135 L64 133 L68 115Z" fill="var(--blue-500, #4A90D9)"/>
      {/* Body */}
      <ellipse cx="60" cy="138" rx="28" ry="20" fill="#C4956A" stroke="#a67c52" strokeWidth="2"/>
      {/* Speaking */}
      {speaking && (
        <g>
          <circle cx="100" cy="65" r="4" fill="#C4956A" opacity="0.6">
            <animate attributeName="opacity" values="0.6;0.2;0.6" dur="1s" repeatCount="indefinite"/>
          </circle>
          <circle cx="108" cy="55" r="3" fill="#C4956A" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1s" repeatCount="indefinite"/>
          </circle>
        </g>
      )}
    </svg>
  );
}
