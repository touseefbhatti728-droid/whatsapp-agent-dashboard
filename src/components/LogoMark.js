// The NextReply logo icon (same as on nextreply.io). Other app names keep a letter tile.
export default function LogoMark({ appName = "NextReply", className = "h-9 w-9 text-sm" }) {
  if (/^next\s*reply$/i.test(String(appName).trim())) {
    return (
      <svg className={`shrink-0 ${className}`} viewBox="0 0 40 40" role="img" aria-label="NextReply">
        <defs>
          <linearGradient id="nr-gl1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7356FF" />
            <stop offset=".55" stopColor="#5338EC" />
            <stop offset="1" stopColor="#2E2A9C" />
          </linearGradient>
          <radialGradient id="nr-rl1" cx=".92" cy=".95" r=".7">
            <stop offset="0" stopColor="#22D3C0" stopOpacity=".95" />
            <stop offset="1" stopColor="#22D3C0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#nr-gl1)" />
        <rect width="40" height="40" rx="12" fill="url(#nr-rl1)" />
        <rect x=".75" y=".75" width="38.5" height="38.5" rx="11.3" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" />
        <path d="M16.2 9.6h7.6a7.4 7.4 0 0 1 7.4 7.4v3.6a7.4 7.4 0 0 1-7.4 7.4h-7.1l-5.3 4.3c-.7.5-1.6 0-1.5-.8l.5-4.6a7.4 7.4 0 0 1-2.6-5.7V17a7.4 7.4 0 0 1 7.4-7.4z" fill="#fff" />
        <path d="M24.6 23.4v-1.6a3.6 3.6 0 0 0-3.6-3.6h-6" fill="none" stroke="#4A34E0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17.9 15.1 14.8 18.2l3.1 3.1" fill="none" stroke="#4A34E0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return <div className={`logo-mark ${className}`}>{String(appName || "?").charAt(0)}</div>;
}
