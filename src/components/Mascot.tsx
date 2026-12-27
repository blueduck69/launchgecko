export function Mascot() {
  return (
    <svg
      viewBox="0 0 420 420"
      className="mascot-svg"
      role="img"
      aria-label="LaunchGecko mascot: a cool blue gecko wearing black sunglasses with folded arms"
    >
      <g strokeLinejoin="round">
        {/* Tail peeking out behind the body */}
        <path
          d="M132 352 C 66 372 28 322 52 284 C 64 265 88 262 102 274 C 86 286 80 304 92 318 C 104 332 128 328 144 318 Z"
          fill="#2455E8"
          stroke="#171717"
          strokeWidth="10"
        />
        {/* Body */}
        <path
          d="M118 248 C 100 292 104 378 146 396 C 182 411 274 411 308 396 C 346 378 344 300 320 248 Z"
          fill="#2455E8"
          stroke="#171717"
          strokeWidth="10"
        />
        {/* Belly */}
        <path
          d="M178 258 C 158 302 164 368 190 396 C 214 404 250 404 272 396 C 296 362 296 300 278 258 Z"
          fill="#F7F6F0"
          stroke="#171717"
          strokeWidth="8"
        />
        {/* Head with eye bumps */}
        <path
          d="M78 206 C 60 170 78 120 118 108 C 126 72 174 58 202 82 C 236 58 292 68 308 104 C 356 116 372 170 350 206 C 332 242 292 252 250 252 L 160 252 C 120 252 92 238 78 206 Z"
          fill="#2455E8"
          stroke="#171717"
          strokeWidth="10"
        />
        {/* Gecko spots */}
        <circle cx="94" cy="132" r="8" fill="#1739A8" />
        <circle cx="338" cy="134" r="8" fill="#1739A8" />
        <circle cx="98" cy="222" r="6" fill="#1739A8" />
        <circle cx="326" cy="224" r="6" fill="#1739A8" />
        <circle cx="202" cy="76" r="6" fill="#1739A8" />
        {/* Cream jaw */}
        <path
          d="M138 220 C 176 236 262 238 306 218 C 304 250 270 270 222 270 C 176 270 146 252 138 220 Z"
          fill="#F7F6F0"
          stroke="#171717"
          strokeWidth="9"
        />
        {/* Smile */}
        <path d="M168 236 C 194 256 248 258 278 232" fill="none" stroke="#171717" strokeWidth="9" strokeLinecap="round" />
        {/* Sunglasses: left lens */}
        <g transform="rotate(-5 148 170)">
          <rect x="84" y="138" width="124" height="66" rx="30" fill="#171717" stroke="#171717" strokeWidth="10" />
          <path d="M106 158 H134" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.92" />
          <circle cx="184" cy="156" r="5" fill="#FFFFFF" opacity="0.85" />
        </g>
        {/* Sunglasses: right lens */}
        <g transform="rotate(5 286 170)">
          <rect x="222" y="138" width="124" height="66" rx="30" fill="#171717" stroke="#171717" strokeWidth="10" />
          <path d="M244 158 H272" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.92" />
          <circle cx="322" cy="156" r="5" fill="#FFFFFF" opacity="0.85" />
        </g>
        <path d="M200 160 Q 218 148 236 160" fill="none" stroke="#171717" strokeWidth="11" strokeLinecap="round" />
        <path d="M80 166 L 92 164 M 340 166 L 327 164" stroke="#171717" strokeWidth="11" strokeLinecap="round" />
        {/* Folded arms */}
        <path
          d="M128 290 C 108 326 120 358 156 360 L 262 344"
          fill="none"
          stroke="#171717"
          strokeWidth="48"
          strokeLinecap="round"
        />
        <path
          d="M128 290 C 108 326 120 358 156 360 L 262 344"
          fill="none"
          stroke="#2455E8"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          d="M308 290 C 328 326 316 362 284 364 L 174 348"
          fill="none"
          stroke="#171717"
          strokeWidth="48"
          strokeLinecap="round"
        />
        <path
          d="M308 290 C 328 326 316 362 284 364 L 174 348"
          fill="none"
          stroke="#2455E8"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <circle cx="268" cy="344" r="20" fill="#2455E8" stroke="#171717" strokeWidth="9" />
        <circle cx="168" cy="348" r="20" fill="#2455E8" stroke="#171717" strokeWidth="9" />
        <path
          d="M260 338 l 10 4 M 266 350 l 10 2 M 176 342 l -10 4 M 170 354 l -10 2"
          stroke="#171717"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Little cool marks */}
        <path d="M52 82 l 8 16 M 34 96 l 16 8" stroke="#FFD84D" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}
