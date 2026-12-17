export function Monogram({ size = 40, draw = false }) {
  return (
    <svg className={`mono ${draw ? 'draw' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path className="m-outer" d="M32 3 L60 32 L32 61 L4 32 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path className="m-inner" d="M32 10 L53 32 L32 54 L11 32 Z" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".55" />
      <text x="32" y="37" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="600" fontSize="17" letterSpacing="1" fill="currentColor">
        KJ
      </text>
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <b>KRISHNA</b>
      <i>Jewelers</i>
    </span>
  );
}
