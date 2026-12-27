import { Link } from 'react-router-dom';

interface LogoProps {
  compact?: boolean;
  onNavigate?: () => void;
}

export function GeckoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      role="img"
      aria-label="LaunchGecko mascot"
      className="gecko-mark"
    >
      <path
        d="M10 34.5C10 22 19 12 31.5 12c4.2 0 7.8 1 10.8 3l7.7-5.2-2.4 10.5c3 3.8 4.4 8 4.4 12.7 0 8.8-6.4 13-15.5 13H19.2C13.6 46 10 42 10 34.5Z"
        fill="#2455E8"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path
        d="M17 24.5h25v8.2c0 4-2.8 6.3-6.9 6.3H24c-4.3 0-7-2.4-7-6.3v-8.2Z"
        fill="#171717"
      />
      <path d="M25 25.5v6M35.5 25.5v6" stroke="#F7F6F0" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 45.2c4.3 2 10.3 1.9 14.3-.3" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <circle cx="48.5" cy="12" r="3.2" fill="#FF8A4C" />
    </svg>
  );
}

export function Logo({ compact = false, onNavigate }: LogoProps) {
  return (
    <Link to="/" className="logo" aria-label="LaunchGecko home" onClick={onNavigate}>
      <GeckoMark size={compact ? 32 : 42} />
      <span className="logo__word">LaunchGecko</span>
    </Link>
  );
}
